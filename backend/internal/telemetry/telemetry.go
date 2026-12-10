package telemetry

import (
	"context"
	"fmt"
	"math"
	"os"
	"runtime"
	"strconv"
	"strings"
	"time"

	"github.com/shirou/gopsutil/v4/cpu"
	"github.com/shirou/gopsutil/v4/disk"
	"github.com/shirou/gopsutil/v4/host"
	"github.com/shirou/gopsutil/v4/mem"
)

const thermalZonePath = "/sys/class/thermal/thermal_zone0/temp"

// Metrics holds a point-in-time snapshot of host system health.
type Metrics struct {
	CPUPercent      float64   `json:"cpu_percent"`
	RAMTotalMB      uint64    `json:"ram_total_mb"`
	RAMUsedMB       uint64    `json:"ram_used_mb"`
	RAMAvailableMB  uint64    `json:"ram_available_mb"`
	RAMUsedPercent  float64   `json:"ram_used_percent"`
	DiskTotalGB     float64   `json:"disk_total_gb"`
	DiskUsedGB      float64   `json:"disk_used_gb"`
	DiskFreeGB      float64   `json:"disk_free_gb"`
	DiskUsedPercent float64   `json:"disk_used_percent"`
	UptimeSeconds   uint64    `json:"uptime_seconds"`
	OS              string    `json:"os"`
	Platform        string    `json:"platform"`
	Arch            string    `json:"arch"`
	CPUTempC        *float64  `json:"cpu_temp_c,omitempty"`
	CollectedAt     time.Time `json:"collected_at"`
}

// Collector gathers cross-platform system metrics for the host and data directory.
type Collector struct {
	dataDir string
}

// NewCollector creates a Collector targeting dataDir for disk usage metrics
// and primes the non-blocking CPU percent sampler.
func NewCollector(dataDir string) *Collector {
	// Prime CPU counters so subsequent interval=0 reads return meaningful deltas immediately.
	_, _ = cpu.Percent(0, false)
	return &Collector{dataDir: dataDir}
}

// Collect gathers CPU, memory, disk, host, and (when available) Raspberry Pi CPU temperature metrics.
func (c *Collector) Collect(ctx context.Context) (*Metrics, error) {
	vm, err := mem.VirtualMemoryWithContext(ctx)
	if err != nil {
		return nil, fmt.Errorf("read virtual memory: %w", err)
	}

	cpuPercents, err := cpu.PercentWithContext(ctx, 0, false)
	var cpuPct float64
	if err == nil && len(cpuPercents) > 0 {
		cpuPct = round1(cpuPercents[0])
	}

	diskPath := c.dataDir
	if diskPath == "" {
		diskPath = "."
	}
	du, err := disk.UsageWithContext(ctx, diskPath)
	if err != nil {
		return nil, fmt.Errorf("read disk usage for %q: %w", diskPath, err)
	}

	hi, err := host.InfoWithContext(ctx)
	var uptime uint64
	platform := runtime.GOOS
	if err == nil && hi != nil {
		uptime = hi.Uptime
		if hi.Platform != "" {
			platform = hi.Platform
		}
	}

	const bytesPerMB = 1024 * 1024
	const bytesPerGB = 1024 * 1024 * 1024

	m := &Metrics{
		CPUPercent:      cpuPct,
		RAMTotalMB:      vm.Total / bytesPerMB,
		RAMUsedMB:       vm.Used / bytesPerMB,
		RAMAvailableMB:  vm.Available / bytesPerMB,
		RAMUsedPercent:  round1(vm.UsedPercent),
		DiskTotalGB:     round2(float64(du.Total) / bytesPerGB),
		DiskUsedGB:      round2(float64(du.Used) / bytesPerGB),
		DiskFreeGB:      round2(float64(du.Free) / bytesPerGB),
		DiskUsedPercent: round1(du.UsedPercent),
		UptimeSeconds:   uptime,
		OS:              runtime.GOOS,
		Platform:        platform,
		Arch:            runtime.GOARCH,
		CPUTempC:        readCPUTempC(thermalZonePath),
		CollectedAt:     time.Now().UTC(),
	}

	return m, nil
}

// MemorySnapshot returns total and currently available RAM in MiB.
func (c *Collector) MemorySnapshot(ctx context.Context) (totalMB uint64, availableMB uint64, err error) {
	vm, err := mem.VirtualMemoryWithContext(ctx)
	if err != nil {
		return 0, 0, fmt.Errorf("read virtual memory: %w", err)
	}
	const bytesPerMB = 1024 * 1024
	return vm.Total / bytesPerMB, vm.Available / bytesPerMB, nil
}

// readCPUTempC reads the Linux thermal zone file (standard on Raspberry Pi OS)
// and converts millidegrees Celsius to degrees Celsius. Returns nil if unavailable.
func readCPUTempC(path string) *float64 {
	raw, err := os.ReadFile(path)
	if err != nil {
		return nil
	}
	milli, err := strconv.ParseFloat(strings.TrimSpace(string(raw)), 64)
	if err != nil {
		return nil
	}
	tempC := round1(milli / 1000.0)
	return &tempC
}

func round1(v float64) float64 {
	return math.Round(v*10) / 10
}

func round2(v float64) float64 {
	return math.Round(v*100) / 100
}
