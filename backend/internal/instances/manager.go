package instances

import (
	"bufio"
	"context"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"math"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strings"
	"sync"
	"time"

	"github.com/patrickwahler/redberry/internal/javaenv"
	"github.com/patrickwahler/redberry/internal/minecraft"
	"github.com/patrickwahler/redberry/internal/ramguard"
	"github.com/patrickwahler/redberry/internal/store"
	"github.com/patrickwahler/redberry/internal/versions"
	"github.com/shirou/gopsutil/v4/process"
)

const (
	StatusDownloading = "downloading"
	StatusStopped     = "stopped"
	StatusStarting    = "starting"
	StatusRunning     = "running"
	StatusStopping    = "stopping"
	StatusError       = "error"

	ServerJarName   = "server.jar"
	ConsoleRingSize = 500
	StopGracePeriod = 20 * time.Second
)

var (
	validIDRe = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{1,38}$`)

	// Patterns to track live state and player count from Minecraft stdout.
	doneLineRe   = regexp.MustCompile(`Done \([0-9.,]+s\)! For help, type "help"`)
	playerJoinRe = regexp.MustCompile(`:\s+([A-Za-z0-9_]{1,16}) joined the game`)
	playerLeftRe = regexp.MustCompile(`:\s+([A-Za-z0-9_]{1,16}) left the game`)

	ErrInvalidID          = errors.New("invalid instance ID: must be 2-39 lowercase alphanumeric characters or hyphens")
	ErrPortInUse          = errors.New("port is already assigned to another instance")
	ErrEULANotAccepted    = errors.New("Minecraft EULA must be accepted before starting this instance")
	ErrInstanceRunning    = errors.New("instance is currently running")
	ErrInstanceNotRunning = errors.New("instance is not running")
	ErrInstanceBusy       = errors.New("instance is currently busy (downloading or transitioning)")
	ErrServerJarMissing   = errors.New("server.jar is not present yet")
)

// Optimized Aikar's G1GC flags tuned for Minecraft on ARM64 / Raspberry Pi.
var defaultAikarFlags = []string{
	"-XX:+UseG1GC",
	"-XX:+ParallelRefProcEnabled",
	"-XX:MaxGCPauseMillis=200",
	"-XX:+UnlockExperimentalVMOptions",
	"-XX:+DisableExplicitGC",
	"-XX:+AlwaysPreTouch",
	"-XX:G1NewSizePercent=30",
	"-XX:G1MaxNewSizePercent=40",
	"-XX:G1HeapRegionSize=8M",
	"-XX:G1ReservePercent=20",
	"-XX:G1HeapWastePercent=5",
	"-XX:G1MixedGCCountTarget=4",
	"-XX:InitiatingHeapOccupancyPercent=15",
	"-XX:G1MixedGCLiveThresholdPercent=90",
	"-XX:G1RSetUpdatingPauseTimePercent=5",
	"-XX:SurvivorRatio=32",
	"-XX:+PerfDisableSharedMem",
	"-XX:MaxTenuringThreshold=1",
}

// RunningInstanceSummary is returned in RAM Guard 409 responses so the UI
// can offer to stop a running server.
type RunningInstanceSummary struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	RAMMB uint64 `json:"ram_mb"`
}

// InsufficientRAMError is returned when RAM Guard denies starting an instance.
type InsufficientRAMError struct {
	Decision         ramguard.Decision        `json:"decision"`
	RunningInstances []RunningInstanceSummary `json:"running_instances"`
}

func (e *InsufficientRAMError) Error() string {
	return e.Decision.Reason
}

// RuntimeState describes the live operational status and resource metrics of an instance.
type RuntimeState struct {
	Status           string    `json:"status"`
	DownloadProgress int       `json:"download_progress"`
	LastError        string    `json:"last_error,omitempty"`
	PID              int32     `json:"pid,omitempty"`
	CPUPercent       float64   `json:"cpu_percent"`
	RAMUsedMB        uint64    `json:"ram_used_mb"`
	UptimeSeconds    int64     `json:"uptime_seconds"`
	PlayersOnline    int       `json:"players_online"`
	StartedAt        *time.Time `json:"started_at,omitempty"`
}

// InstanceView combines persisted instance metadata with live runtime state.
type InstanceView struct {
	store.Instance
	Runtime RuntimeState `json:"runtime"`
}

// CreateInput holds parameters for creating a new Minecraft instance.
type CreateInput struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	Icon         string `json:"icon"`
	Notes        string `json:"notes"`
	Engine       string `json:"engine"`
	MCVersion    string `json:"mc_version"`
	Port         int    `json:"port"`
	RAMMB        uint64 `json:"ram_mb"`
	JVMArgs      string `json:"jvm_args"`
	JavaPath     string `json:"java_path"`
	EULAAccepted bool   `json:"eula_accepted"`
	AutoStart    bool   `json:"auto_start"`
	MOTD         string `json:"motd"`
}

// UpdateInput holds mutable configuration fields for an existing instance.
type UpdateInput struct {
	Name         *string `json:"name,omitempty"`
	Icon         *string `json:"icon,omitempty"`
	Notes        *string `json:"notes,omitempty"`
	Port         *int    `json:"port,omitempty"`
	RAMMB        *uint64 `json:"ram_mb,omitempty"`
	JVMArgs      *string `json:"jvm_args,omitempty"`
	JavaPath     *string `json:"java_path,omitempty"`
	EULAAccepted *bool   `json:"eula_accepted,omitempty"`
	AutoStart    *bool   `json:"auto_start,omitempty"`
}

// ConsoleLine represents a single timestamped line in an instance's console buffer.
type ConsoleLine struct {
	Timestamp time.Time `json:"timestamp"`
	Line      string    `json:"line"`
}

type consoleHub struct {
	mu          sync.RWMutex
	lines       []ConsoleLine
	subscribers map[chan ConsoleLine]struct{}
}

func newConsoleHub() *consoleHub {
	return &consoleHub{
		lines:       make([]ConsoleLine, 0, ConsoleRingSize),
		subscribers: make(map[chan ConsoleLine]struct{}),
	}
}

func (h *consoleHub) append(line string) {
	entry := ConsoleLine{
		Timestamp: time.Now().UTC(),
		Line:      line,
	}

	h.mu.Lock()
	if len(h.lines) >= ConsoleRingSize {
		copy(h.lines, h.lines[1:])
		h.lines[len(h.lines)-1] = entry
	} else {
		h.lines = append(h.lines, entry)
	}
	for ch := range h.subscribers {
		select {
		case ch <- entry:
		default:
			// Drop for slow consumers so the server stdout reader never blocks.
		}
	}
	h.mu.Unlock()
}

func (h *consoleHub) subscribe() ([]ConsoleLine, chan ConsoleLine, func()) {
	ch := make(chan ConsoleLine, 128)
	h.mu.Lock()
	history := make([]ConsoleLine, len(h.lines))
	copy(history, h.lines)
	h.subscribers[ch] = struct{}{}
	h.mu.Unlock()

	unsub := func() {
		h.mu.Lock()
		delete(h.subscribers, ch)
		close(ch)
		h.mu.Unlock()
	}
	return history, ch, unsub
}

type managedProcess struct {
	mu               sync.Mutex
	status           string
	downloadProgress int
	lastError        string
	cmd              *exec.Cmd
	stdin            io.WriteCloser
	proc             *process.Process
	pid              int32
	startedAt        time.Time
	doneCh           chan struct{}
	startCancel      context.CancelFunc
	players          map[string]struct{}
	console          *consoleHub
}

func newManagedProcess() *managedProcess {
	return &managedProcess{
		status:  StatusStopped,
		players: make(map[string]struct{}),
		console: newConsoleHub(),
	}
}

// Manager coordinates all Minecraft server instances, their processes, and downloads.
type Manager struct {
	instancesDir string
	store        *store.Store
	ramGuard     *ramguard.Guard
	versions     *versions.Provider
	javaMgr      *javaenv.Manager
	logger       *slog.Logger

	mu    sync.RWMutex
	procs map[string]*managedProcess
}

// NewManager creates an Instance Manager.
func NewManager(instancesDir string, st *store.Store, guard *ramguard.Guard, ver *versions.Provider, logger *slog.Logger) *Manager {
	if logger == nil {
		logger = slog.Default()
	}
	cleanDir := filepath.Clean(instancesDir)
	runtimesDir := filepath.Join(filepath.Dir(cleanDir), "runtimes")
	return &Manager{
		instancesDir: cleanDir,
		store:        st,
		ramGuard:     guard,
		versions:     ver,
		javaMgr:      javaenv.NewManager(runtimesDir),
		logger:       logger,
		procs:        make(map[string]*managedProcess),
	}
}

// ValidateID checks that id matches the strict slug pattern and cannot traverse directories.
func ValidateID(id string) error {
	if !validIDRe.MatchString(id) {
		return ErrInvalidID
	}
	return nil
}

// InstanceDir returns the safe filesystem directory for an instance ID.
func (m *Manager) InstanceDir(id string) (string, error) {
	if err := ValidateID(id); err != nil {
		return "", err
	}
	dir := filepath.Join(m.instancesDir, id)
	rel, err := filepath.Rel(m.instancesDir, dir)
	if err != nil || strings.HasPrefix(rel, "..") || filepath.IsAbs(rel) {
		return "", ErrInvalidID
	}
	return dir, nil
}

// List returns all instances combined with their live runtime states.
func (m *Manager) List(ctx context.Context) ([]InstanceView, error) {
	insts, err := m.store.ListInstances(ctx)
	if err != nil {
		return nil, err
	}
	views := make([]InstanceView, 0, len(insts))
	for _, inst := range insts {
		views = append(views, InstanceView{
			Instance: inst,
			Runtime:  m.runtimeState(inst.ID),
		})
	}
	return views, nil
}

// Get returns a single instance view by ID.
func (m *Manager) Get(ctx context.Context, id string) (*InstanceView, error) {
	if err := ValidateID(id); err != nil {
		return nil, err
	}
	inst, err := m.store.GetInstance(ctx, id)
	if err != nil {
		return nil, err
	}
	return &InstanceView{
		Instance: *inst,
		Runtime:  m.runtimeState(inst.ID),
	}, nil
}

// Create validates and persists a new instance, initializes its directory/config,
// and begins downloading the server JAR asynchronously.
func (m *Manager) Create(ctx context.Context, in CreateInput) (*InstanceView, error) {
	in.ID = strings.ToLower(strings.TrimSpace(in.ID))
	if err := ValidateID(in.ID); err != nil {
		return nil, err
	}
	in.Name = strings.TrimSpace(in.Name)
	if in.Name == "" {
		return nil, fmt.Errorf("instance name is required")
	}
	in.Engine = strings.ToLower(strings.TrimSpace(in.Engine))
	if !versions.IsValidEngine(in.Engine) {
		return nil, versions.ErrInvalidEngine
	}
	in.MCVersion = strings.TrimSpace(in.MCVersion)
	if in.MCVersion == "" {
		return nil, fmt.Errorf("mc_version is required")
	}
	if in.Port == 0 {
		in.Port = 25565
	}
	if in.Port < 1024 || in.Port > 65535 {
		return nil, fmt.Errorf("port must be between 1024 and 65535")
	}
	if in.RAMMB < ramguard.MinInstanceRAMMB {
		return nil, fmt.Errorf("ram_mb must be at least %d", ramguard.MinInstanceRAMMB)
	}
	if strings.ContainsAny(in.JVMArgs, "\r\n\x00") {
		return nil, fmt.Errorf("jvm_args contains invalid control characters")
	}
	jp, err := validateJavaPath(in.JavaPath)
	if err != nil {
		return nil, err
	}
	in.JavaPath = jp

	// Check port collision across existing instances.
	existing, err := m.store.ListInstances(ctx)
	if err != nil {
		return nil, err
	}
	for _, e := range existing {
		if e.ID == in.ID {
			return nil, fmt.Errorf("instance %q already exists", in.ID)
		}
		if e.Port == in.Port {
			return nil, fmt.Errorf("%w: port %d is used by %q", ErrPortInUse, in.Port, e.Name)
		}
	}

	dir, err := m.InstanceDir(in.ID)
	if err != nil {
		return nil, err
	}
	if err := os.MkdirAll(dir, 0o750); err != nil {
		return nil, fmt.Errorf("create instance directory: %w", err)
	}

	if err := minecraft.WriteEULA(dir, in.EULAAccepted); err != nil {
		return nil, fmt.Errorf("write eula.txt: %w", err)
	}

	motd := strings.TrimSpace(in.MOTD)
	if motd == "" {
		motd = fmt.Sprintf("%s — Powered by RedBerry", in.Name)
	}
	// Raspberry Pi optimized server.properties defaults:
	// - Lower view/simulation distances cut active chunk CPU load by ~60%
	// - Async chunk writes reduce microSD card I/O stalls
	// - Whitelist explicitly disabled by default (required for Minecraft 26.x+)
	initProps := map[string]string{
		"server-port":                        fmt.Sprintf("%d", in.Port),
		"motd":                               motd,
		"white-list":                         "false",
		"enforce-whitelist":                  "false",
		"view-distance":                      "8",
		"simulation-distance":                "6",
		"sync-chunk-writes":                  "false",
		"entity-broadcast-range-percentage":  "75",
		"max-players":                        "10",
	}
	if err := minecraft.WriteProperties(filepath.Join(dir, "server.properties"), initProps); err != nil {
		return nil, fmt.Errorf("initialize server.properties: %w", err)
	}

	inst := &store.Instance{
		ID:           in.ID,
		Name:         in.Name,
		Icon:         sanitizeIcon(in.Icon),
		Notes:        sanitizeNotes(in.Notes),
		Engine:       in.Engine,
		MCVersion:    in.MCVersion,
		Port:         in.Port,
		RAMMB:        in.RAMMB,
		JVMArgs:      strings.TrimSpace(in.JVMArgs),
		JavaPath:     strings.TrimSpace(in.JavaPath),
		EULAAccepted: in.EULAAccepted,
		AutoStart:    in.AutoStart,
	}
	if err := m.store.CreateInstance(ctx, inst); err != nil {
		_ = os.RemoveAll(dir)
		return nil, err
	}

	mp := m.getOrCreateProc(inst.ID)
	mp.mu.Lock()
	mp.status = StatusDownloading
	mp.downloadProgress = 0
	mp.lastError = ""
	mp.mu.Unlock()

	go m.downloadServerJar(inst.ID, inst.Engine, inst.MCVersion, dir)

	return &InstanceView{
		Instance: *inst,
		Runtime:  m.runtimeState(inst.ID),
	}, nil
}

func (m *Manager) downloadServerJar(id, engine, mcVersion, dir string) {
	mp := m.getOrCreateProc(id)
	mp.console.append(fmt.Sprintf("[RedBerry] Resolving %s %s download metadata...", engine, mcVersion))

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Minute)
	defer cancel()

	artifact, err := m.versions.ResolveDownload(ctx, engine, mcVersion)
	if err != nil {
		m.failDownload(mp, id, fmt.Errorf("resolve download: %w", err))
		return
	}

	mp.console.append(fmt.Sprintf("[RedBerry] Downloading %s (%s)...", artifact.Filename, artifact.HashAlgo))
	destPath := filepath.Join(dir, ServerJarName)

	err = m.versions.DownloadFile(ctx, artifact, destPath, func(downloaded, total int64) {
		if total > 0 {
			pct := int((downloaded * 100) / total)
			if pct > 100 {
				pct = 100
			}
			mp.mu.Lock()
			mp.downloadProgress = pct
			mp.mu.Unlock()
		}
	})
	if err != nil {
		m.failDownload(mp, id, fmt.Errorf("download server.jar: %w", err))
		return
	}

	mp.mu.Lock()
	mp.status = StatusStopped
	mp.downloadProgress = 100
	mp.lastError = ""
	mp.mu.Unlock()

	mp.console.append(fmt.Sprintf("[RedBerry] Download complete and verified (%s).", artifact.HashAlgo))
	m.logger.Info("server jar downloaded", "instance", id, "engine", engine, "version", mcVersion)
}

func (m *Manager) failDownload(mp *managedProcess, id string, err error) {
	mp.mu.Lock()
	mp.status = StatusError
	mp.lastError = err.Error()
	mp.mu.Unlock()
	mp.console.append(fmt.Sprintf("[RedBerry] ERROR: %v", err))
	m.logger.Error("server jar download failed", "instance", id, "error", err)
}

// Update modifies mutable settings on an existing instance.
func (m *Manager) Update(ctx context.Context, id string, in UpdateInput) (*InstanceView, error) {
	if err := ValidateID(id); err != nil {
		return nil, err
	}
	inst, err := m.store.GetInstance(ctx, id)
	if err != nil {
		return nil, err
	}

	dir, err := m.InstanceDir(id)
	if err != nil {
		return nil, err
	}

	if in.Name != nil {
		name := strings.TrimSpace(*in.Name)
		if name == "" {
			return nil, fmt.Errorf("instance name cannot be empty")
		}
		inst.Name = name
	}
	if in.Icon != nil {
		inst.Icon = sanitizeIcon(*in.Icon)
	}
	if in.Notes != nil {
		inst.Notes = sanitizeNotes(*in.Notes)
	}
	if in.Port != nil && *in.Port != inst.Port {
		if *in.Port < 1024 || *in.Port > 65535 {
			return nil, fmt.Errorf("port must be between 1024 and 65535")
		}
		all, err := m.store.ListInstances(ctx)
		if err != nil {
			return nil, err
		}
		for _, other := range all {
			if other.ID != id && other.Port == *in.Port {
				return nil, fmt.Errorf("%w: port %d is used by %q", ErrPortInUse, *in.Port, other.Name)
			}
		}
		inst.Port = *in.Port
		_ = minecraft.WriteProperties(filepath.Join(dir, "server.properties"), map[string]string{
			"server-port": fmt.Sprintf("%d", inst.Port),
		})
	}
	if in.RAMMB != nil {
		if *in.RAMMB < ramguard.MinInstanceRAMMB {
			return nil, fmt.Errorf("ram_mb must be at least %d", ramguard.MinInstanceRAMMB)
		}
		inst.RAMMB = *in.RAMMB
	}
	if in.JVMArgs != nil {
		if strings.ContainsAny(*in.JVMArgs, "\r\n\x00") {
			return nil, fmt.Errorf("jvm_args contains invalid control characters")
		}
		inst.JVMArgs = strings.TrimSpace(*in.JVMArgs)
	}
	if in.JavaPath != nil {
		jp, err := validateJavaPath(*in.JavaPath)
		if err != nil {
			return nil, err
		}
		inst.JavaPath = jp
	}
	if in.EULAAccepted != nil {
		inst.EULAAccepted = *in.EULAAccepted
		if err := minecraft.WriteEULA(dir, inst.EULAAccepted); err != nil {
			return nil, fmt.Errorf("update eula.txt: %w", err)
		}
	}
	if in.AutoStart != nil {
		inst.AutoStart = *in.AutoStart
	}

	if err := m.store.UpdateInstance(ctx, inst); err != nil {
		return nil, err
	}

	return &InstanceView{
		Instance: *inst,
		Runtime:  m.runtimeState(inst.ID),
	}, nil
}

// Delete removes a stopped instance from the database and filesystem.
func (m *Manager) Delete(ctx context.Context, id string) error {
	if err := ValidateID(id); err != nil {
		return err
	}
	if m.IsActive(id) {
		return ErrInstanceRunning
	}
	dir, err := m.InstanceDir(id)
	if err != nil {
		return err
	}
	if err := m.store.DeleteInstance(ctx, id); err != nil {
		return err
	}

	m.mu.Lock()
	delete(m.procs, id)
	m.mu.Unlock()

	if err := os.RemoveAll(dir); err != nil {
		m.logger.Warn("failed to remove instance directory", "instance", id, "dir", dir, "error", err)
	}
	return nil
}

// IsActive returns true if the instance is currently starting, running, stopping, or downloading.
func (m *Manager) IsActive(id string) bool {
	m.mu.RLock()
	mp, ok := m.procs[id]
	m.mu.RUnlock()
	if !ok {
		return false
	}
	mp.mu.Lock()
	defer mp.mu.Unlock()
	switch mp.status {
	case StatusStarting, StatusRunning, StatusStopping, StatusDownloading:
		return true
	default:
		return false
	}
}

// Start launches the Minecraft JVM for the specified instance after EULA and RAM Guard checks.
func (m *Manager) Start(ctx context.Context, id string) error {
	if err := ValidateID(id); err != nil {
		return err
	}
	inst, err := m.store.GetInstance(ctx, id)
	if err != nil {
		return err
	}
	if !inst.EULAAccepted {
		return ErrEULANotAccepted
	}

	dir, err := m.InstanceDir(id)
	if err != nil {
		return err
	}
	jarPath := filepath.Join(dir, ServerJarName)
	if _, err := os.Stat(jarPath); err != nil {
		return ErrServerJarMissing
	}

	mp := m.getOrCreateProc(id)
	mp.mu.Lock()
	switch mp.status {
	case StatusRunning, StatusStarting:
		mp.mu.Unlock()
		return ErrInstanceRunning
	case StatusDownloading, StatusStopping:
		mp.mu.Unlock()
		return ErrInstanceBusy
	}
	mp.mu.Unlock()

	// Check RAM Guard against currently running instances.
	runningAllocated, runningSummaries := m.runningAllocation(ctx, id)
	decision, err := m.ramGuard.CanStart(ctx, inst.RAMMB, runningAllocated)
	if err != nil {
		return fmt.Errorf("ramguard check failed: %w", err)
	}
	if !decision.Allowed {
		return &InsufficientRAMError{
			Decision:         decision,
			RunningInstances: runningSummaries,
		}
	}

	// Ensure eula.txt reflects acceptance before launch.
	if err := minecraft.WriteEULA(dir, true); err != nil {
		return fmt.Errorf("write eula.txt: %w", err)
	}

	// Resolve Java runtime: auto-provision required LTS (e.g. Java 25 for Minecraft 26.x)
	// when using the default "java" setting and the system JVM is too old.
	javaBin := inst.JavaPath
	if javaBin == "" || javaBin == "java" {
		reqMajor := javaenv.RequiredMajorVersion(inst.MCVersion)
		if localBin, ok := m.javaMgr.ResolveLocal(reqMajor); ok {
			javaBin = localBin
		} else {
			dlCtx, cancel := context.WithTimeout(context.Background(), 10*time.Minute)
			mp.mu.Lock()
			mp.status = StatusStarting
			mp.lastError = ""
			mp.startCancel = cancel
			mp.mu.Unlock()

			instCopy := *inst
			go func() {
				defer func() {
					cancel()
					mp.mu.Lock()
					mp.startCancel = nil
					mp.mu.Unlock()
				}()
				resolved, err := m.javaMgr.EnsureJava(dlCtx, reqMajor, func(msg string) {
					mp.console.append("[RedBerry] " + msg)
				})
				if err != nil {
					mp.mu.Lock()
					if errors.Is(err, context.Canceled) || mp.status == StatusStopped || mp.status == StatusStopping {
						mp.status = StatusStopped
						mp.lastError = ""
						mp.mu.Unlock()
						mp.console.append("[RedBerry] Startup cancelled.")
						return
					}
					mp.status = StatusError
					mp.lastError = err.Error()
					mp.mu.Unlock()
					mp.console.append(fmt.Sprintf("[RedBerry] ERROR: %v", err))
					return
				}
				mp.mu.Lock()
				aborted := mp.status != StatusStarting
				mp.mu.Unlock()
				if aborted {
					mp.console.append("[RedBerry] Startup cancelled.")
					return
				}
				if err := m.launchJavaProcess(&instCopy, dir, mp, resolved); err != nil {
					m.logger.Error("failed to launch instance after Java provisioning", "instance", instCopy.ID, "error", err)
				}
			}()
			return nil
		}
	}

	return m.launchJavaProcess(inst, dir, mp, javaBin)
}

func (m *Manager) launchJavaProcess(inst *store.Instance, dir string, mp *managedProcess, javaBin string) error {
	args := buildJVMArgs(inst.RAMMB, inst.JVMArgs)
	cmd := exec.Command(javaBin, args...)
	cmd.Dir = dir

	stdin, err := cmd.StdinPipe()
	if err != nil {
		return fmt.Errorf("attach stdin: %w", err)
	}
	stdout, err := cmd.StdoutPipe()
	if err != nil {
		_ = stdin.Close()
		return fmt.Errorf("attach stdout: %w", err)
	}
	stderr, err := cmd.StderrPipe()
	if err != nil {
		_ = stdin.Close()
		return fmt.Errorf("attach stderr: %w", err)
	}

	mp.mu.Lock()
	mp.status = StatusStarting
	mp.lastError = ""
	mp.players = make(map[string]struct{})
	mp.cmd = cmd
	mp.stdin = stdin
	mp.doneCh = make(chan struct{})
	mp.startedAt = time.Now().UTC()
	mp.mu.Unlock()

	mp.console.append(fmt.Sprintf("[RedBerry] Starting %s (%s %s, %d MB RAM)...", inst.Name, inst.Engine, inst.MCVersion, inst.RAMMB))

	if err := cmd.Start(); err != nil {
		mp.mu.Lock()
		mp.status = StatusError
		mp.lastError = fmt.Sprintf("failed to launch Java: %v", err)
		mp.cmd = nil
		mp.stdin = nil
		close(mp.doneCh)
		mp.mu.Unlock()
		mp.console.append(fmt.Sprintf("[RedBerry] ERROR: failed to launch Java: %v", err))
		return fmt.Errorf("start java process: %w", err)
	}

	pid := int32(cmd.Process.Pid)
	procHandle, _ := process.NewProcess(pid)

	mp.mu.Lock()
	mp.pid = pid
	mp.proc = procHandle
	mp.mu.Unlock()

	var ioWG sync.WaitGroup
	ioWG.Add(2)
	go m.pipeReader(mp, stdout, &ioWG)
	go m.pipeReader(mp, stderr, &ioWG)

	go func() {
		ioWG.Wait()
		waitErr := cmd.Wait()

		mp.mu.Lock()
		prevStatus := mp.status
		mp.cmd = nil
		mp.stdin = nil
		mp.proc = nil
		mp.pid = 0
		mp.players = make(map[string]struct{})
		if waitErr != nil && prevStatus != StatusStopping {
			mp.status = StatusError
			mp.lastError = fmt.Sprintf("server exited unexpectedly: %v", waitErr)
			mp.console.append(fmt.Sprintf("[RedBerry] Process exited with error: %v", waitErr))
		} else {
			mp.status = StatusStopped
			mp.console.append("[RedBerry] Server stopped.")
		}
		doneCh := mp.doneCh
		mp.mu.Unlock()

		close(doneCh)
		m.logger.Info("minecraft server exited", "instance", inst.ID, "error", waitErr)
	}()

	return nil
}

// Stop gracefully stops a running Minecraft instance by sending "stop\n" to stdin,
// waiting up to StopGracePeriod, and force-killing if unresponsive.
func (m *Manager) Stop(ctx context.Context, id string) error {
	if err := ValidateID(id); err != nil {
		return err
	}
	m.mu.RLock()
	mp, ok := m.procs[id]
	m.mu.RUnlock()
	if !ok {
		return ErrInstanceNotRunning
	}

	mp.mu.Lock()
	prevStatus := mp.status
	if prevStatus != StatusRunning && prevStatus != StatusStarting {
		mp.mu.Unlock()
		return ErrInstanceNotRunning
	}
	mp.status = StatusStopping
	stdin := mp.stdin
	cmd := mp.cmd
	doneCh := mp.doneCh
	startCancel := mp.startCancel
	mp.mu.Unlock()

	// If the instance is still provisioning Java before the JVM has spawned, cancel immediately.
	if cmd == nil && doneCh == nil {
		if startCancel != nil {
			startCancel()
		}
		mp.mu.Lock()
		if mp.cmd == nil {
			mp.status = StatusStopped
			mp.lastError = ""
		}
		mp.mu.Unlock()
		mp.console.append("[RedBerry] Startup cancelled by user.")
		return nil
	}

	if prevStatus == StatusStarting {
		mp.console.append("[RedBerry] Aborting server startup...")
	} else {
		mp.console.append("[RedBerry] Sending graceful stop command...")
	}
	if stdin != nil {
		_, _ = io.WriteString(stdin, "stop\n")
	}

	grace := StopGracePeriod
	if prevStatus == StatusStarting {
		// During early startup Minecraft often does not process stdin "stop" yet;
		// use a shorter grace period before terminating the JVM cleanly.
		grace = 5 * time.Second
	}
	timer := time.NewTimer(grace)
	defer timer.Stop()

	select {
	case <-doneCh:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	case <-timer.C:
		mp.console.append("[RedBerry] Graceful stop timed out; terminating process...")
		if cmd != nil && cmd.Process != nil {
			_ = cmd.Process.Kill()
		}
		select {
		case <-doneCh:
		case <-time.After(5 * time.Second):
		}
		return nil
	}
}

// Restart stops an instance (if active) and starts it again.
func (m *Manager) Restart(ctx context.Context, id string) error {
	if m.IsActive(id) {
		if err := m.Stop(ctx, id); err != nil && !errors.Is(err, ErrInstanceNotRunning) {
			return err
		}
	}
	return m.Start(ctx, id)
}

// SendCommand writes a console command to a running instance's stdin.
func (m *Manager) SendCommand(id, command string) error {
	if err := ValidateID(id); err != nil {
		return err
	}
	command = strings.TrimSpace(command)
	if command == "" {
		return fmt.Errorf("command cannot be empty")
	}
	if strings.ContainsAny(command, "\r\n") {
		return fmt.Errorf("command must be a single line")
	}

	m.mu.RLock()
	mp, ok := m.procs[id]
	m.mu.RUnlock()
	if !ok {
		return ErrInstanceNotRunning
	}

	mp.mu.Lock()
	defer mp.mu.Unlock()
	if (mp.status != StatusRunning && mp.status != StatusStarting) || mp.stdin == nil {
		return ErrInstanceNotRunning
	}

	mp.console.append("> " + command)
	_, err := io.WriteString(mp.stdin, command+"\n")
	return err
}

// SubscribeConsole returns buffered history lines, a live channel, and an unsubscribe function.
func (m *Manager) SubscribeConsole(id string) ([]ConsoleLine, chan ConsoleLine, func(), error) {
	if err := ValidateID(id); err != nil {
		return nil, nil, nil, err
	}
	mp := m.getOrCreateProc(id)
	hist, ch, unsub := mp.console.subscribe()
	return hist, ch, unsub, nil
}

// ShutdownAll gracefully stops all active Minecraft server instances in parallel.
func (m *Manager) ShutdownAll(ctx context.Context) {
	m.mu.RLock()
	ids := make([]string, 0, len(m.procs))
	for id := range m.procs {
		ids = append(ids, id)
	}
	m.mu.RUnlock()

	var wg sync.WaitGroup
	for _, id := range ids {
		if !m.IsActive(id) {
			continue
		}
		wg.Add(1)
		go func(instID string) {
			defer wg.Done()
			m.logger.Info("stopping instance for daemon shutdown", "instance", instID)
			if err := m.Stop(ctx, instID); err != nil && !errors.Is(err, ErrInstanceNotRunning) {
				m.logger.Error("failed to stop instance cleanly", "instance", instID, "error", err)
			}
		}(id)
	}
	wg.Wait()
}

func (m *Manager) pipeReader(mp *managedProcess, r io.Reader, wg *sync.WaitGroup) {
	defer wg.Done()
	scanner := bufio.NewScanner(r)
	scanner.Buffer(make([]byte, 0, 64*1024), 512*1024)

	for scanner.Scan() {
		line := scanner.Text()
		mp.console.append(line)

		if doneLineRe.MatchString(line) {
			mp.mu.Lock()
			if mp.status == StatusStarting {
				mp.status = StatusRunning
			}
			mp.mu.Unlock()
		} else if match := playerJoinRe.FindStringSubmatch(line); len(match) == 2 {
			mp.mu.Lock()
			mp.players[match[1]] = struct{}{}
			mp.mu.Unlock()
		} else if match := playerLeftRe.FindStringSubmatch(line); len(match) == 2 {
			mp.mu.Lock()
			delete(mp.players, match[1])
			mp.mu.Unlock()
		}
	}
}

func (m *Manager) getOrCreateProc(id string) *managedProcess {
	m.mu.Lock()
	defer m.mu.Unlock()
	mp, ok := m.procs[id]
	if !ok {
		mp = newManagedProcess()
		m.procs[id] = mp
	}
	return mp
}

func (m *Manager) runningAllocation(ctx context.Context, excludeID string) (uint64, []RunningInstanceSummary) {
	insts, err := m.store.ListInstances(ctx)
	if err != nil {
		return 0, nil
	}

	var total uint64
	var summaries []RunningInstanceSummary
	for _, inst := range insts {
		if inst.ID == excludeID {
			continue
		}
		m.mu.RLock()
		mp, ok := m.procs[inst.ID]
		m.mu.RUnlock()
		if !ok {
			continue
		}
		mp.mu.Lock()
		active := mp.status == StatusRunning || mp.status == StatusStarting
		mp.mu.Unlock()
		if active {
			total += inst.RAMMB
			summaries = append(summaries, RunningInstanceSummary{
				ID:    inst.ID,
				Name:  inst.Name,
				RAMMB: inst.RAMMB,
			})
		}
	}
	return total, summaries
}

func (m *Manager) runtimeState(id string) RuntimeState {
	m.mu.RLock()
	mp, ok := m.procs[id]
	m.mu.RUnlock()
	if !ok {
		return RuntimeState{Status: StatusStopped}
	}

	mp.mu.Lock()
	state := RuntimeState{
		Status:           mp.status,
		DownloadProgress: mp.downloadProgress,
		LastError:        mp.lastError,
		PID:              mp.pid,
		PlayersOnline:    len(mp.players),
	}
	proc := mp.proc
	startedAt := mp.startedAt
	mp.mu.Unlock()

	if state.Status == StatusRunning || state.Status == StatusStarting || state.Status == StatusStopping {
		t := startedAt
		state.StartedAt = &t
		state.UptimeSeconds = int64(time.Since(startedAt).Seconds())
		if proc != nil {
			if cpuPct, err := proc.CPUPercent(); err == nil {
				state.CPUPercent = math.Round(cpuPct*10) / 10
			}
			if memInfo, err := proc.MemoryInfo(); err == nil && memInfo != nil {
				state.RAMUsedMB = memInfo.RSS / (1024 * 1024)
			}
		}
	}

	return state
}

func buildJVMArgs(ramMB uint64, customArgs string) []string {
	args := make([]string, 0, len(defaultAikarFlags)+8)
	args = append(args, fmt.Sprintf("-Xms%dM", ramMB), fmt.Sprintf("-Xmx%dM", ramMB))
	args = append(args, defaultAikarFlags...)
	if extra := strings.Fields(customArgs); len(extra) > 0 {
		args = append(args, extra...)
	}
	args = append(args, "-jar", ServerJarName, "nogui")
	return args
}

// validateJavaPath prevents arbitrary binary execution by only permitting "java"
// or an absolute path whose final binary name is "java" or "java.exe" without traversal.
func validateJavaPath(raw string) (string, error) {
	jp := strings.TrimSpace(raw)
	if jp == "" || jp == "java" {
		return "java", nil
	}
	if strings.ContainsAny(jp, "\r\n\x00") {
		return "", fmt.Errorf("java_path contains invalid control characters")
	}
	cleaned := filepath.Clean(jp)
	if !filepath.IsAbs(cleaned) {
		return "", fmt.Errorf("java_path must be 'java' or an absolute path to a java binary")
	}
	for _, part := range strings.Split(filepath.ToSlash(jp), "/") {
		if part == ".." {
			return "", fmt.Errorf("java_path must not contain parent directory traversal")
		}
	}
	base := strings.ToLower(filepath.Base(cleaned))
	if base != "java" && base != "java.exe" {
		return "", fmt.Errorf("java_path must point to a java executable (got %q)", base)
	}
	return cleaned, nil
}

func sanitizeIcon(raw string) string {
	s := strings.TrimSpace(raw)
	s = strings.Map(func(r rune) rune {
		if r < 0x20 || r == 0x7f {
			return -1
		}
		return r
	}, s)
	runes := []rune(s)
	if len(runes) > 4 {
		runes = runes[:4]
	}
	return string(runes)
}

func sanitizeNotes(raw string) string {
	s := strings.TrimSpace(raw)
	runes := []rune(s)
	if len(runes) > 280 {
		runes = runes[:280]
	}
	return string(runes)
}
