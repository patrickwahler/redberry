package api

import (
	"errors"
	"fmt"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"
)

const (
	defaultFallbackHostname = "redberry"
	hostnameUnsupportedMsg  = "Hostname changes require RedBerry Pi image v1.0.21 or newer. You can also change it via SSH with: sudo hostnamectl set-hostname <name> && sudo systemctl restart avahi-daemon"
)

var (
	hostnamePattern = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{0,30}[a-z0-9]$`)

	reservedHostnames = map[string]struct{}{
		"localhost":     {},
		"local":         {},
		"broadcasthost": {},
		"ip6-localhost": {},
		"ip6-loopback":  {},
	}

	// Overridable paths and hooks for unit testing.
	hostnameHelperPath   = "/usr/local/libexec/redberry/apply-hostname.sh"
	desiredHostnameDir   = "/etc/redberry"
	desiredHostnameFile  = "desired-hostname"
	osHostnameFunc       = os.Hostname
	hostnamePollTimeout  = 3 * time.Second
	hostnamePollInterval = 250 * time.Millisecond
)

// ValidateHostname normalizes and strictly validates a Linux/mDNS hostname.
// It trims whitespace, lowercases, strips an optional ".local" suffix, enforces
// 2..32 lowercase ASCII letters/digits/hyphens with no leading or trailing hyphen,
// and rejects reserved system hostnames.
func ValidateHostname(raw string) (string, error) {
	h := strings.ToLower(strings.TrimSpace(raw))
	h = strings.TrimSuffix(h, ".local")
	h = strings.TrimSpace(h)

	if len(h) < 2 || len(h) > 32 {
		return "", errors.New("hostname must be between 2 and 32 characters")
	}
	if !hostnamePattern.MatchString(h) {
		return "", errors.New("hostname may only contain lowercase letters, digits, and hyphens, and cannot start or end with a hyphen")
	}
	if _, reserved := reservedHostnames[h]; reserved {
		return "", fmt.Errorf("hostname %q is reserved and cannot be used", h)
	}
	return h, nil
}

type networkInfoResponse struct {
	Hostname          string   `json:"hostname"`
	MDNSURL           string   `json:"mdns_url"`
	IPAddresses       []string `json:"ip_addresses"`
	CanChangeHostname bool     `json:"can_change_hostname"`
}

type updateHostnameRequest struct {
	Hostname string `json:"hostname"`
}

type updateHostnameResponse struct {
	Hostname string `json:"hostname"`
	MDNSURL  string `json:"mdns_url"`
	Applied  bool   `json:"applied"`
}

func (s *Server) handleGetNetwork(w http.ResponseWriter, r *http.Request) {
	hostname := currentHostname()
	writeJSON(w, http.StatusOK, networkInfoResponse{
		Hostname:          hostname,
		MDNSURL:           fmt.Sprintf("http://%s.local", strings.ToLower(hostname)),
		IPAddresses:       activeIPv4Addresses(),
		CanChangeHostname: canChangeHostname(),
	})
}

func (s *Server) handleUpdateHostname(w http.ResponseWriter, r *http.Request) {
	var req updateHostnameRequest
	if err := decodeJSON(w, r, &req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{
			"error": err.Error(),
			"code":  "INVALID_HOSTNAME",
		})
		return
	}

	hostname, err := ValidateHostname(req.Hostname)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{
			"error": err.Error(),
			"code":  "INVALID_HOSTNAME",
		})
		return
	}

	if !canChangeHostname() {
		writeJSON(w, http.StatusNotImplemented, map[string]string{
			"error": hostnameUnsupportedMsg,
			"code":  "HOSTNAME_CHANGE_UNSUPPORTED",
		})
		return
	}

	if err := writeDesiredHostname(hostname); err != nil {
		s.logger.Error("failed to write desired hostname", "hostname", hostname, "error", err)
		writeError(w, http.StatusInternalServerError, "failed to persist hostname change request")
		return
	}

	applied := waitForHostnameApplied(r, hostname)
	writeJSON(w, http.StatusOK, updateHostnameResponse{
		Hostname: hostname,
		MDNSURL:  fmt.Sprintf("http://%s.local", hostname),
		Applied:  applied,
	})
}

func currentHostname() string {
	h, err := osHostnameFunc()
	if err != nil {
		return defaultFallbackHostname
	}
	h = strings.TrimSpace(h)
	if strings.HasSuffix(strings.ToLower(h), ".local") {
		h = h[:len(h)-len(".local")]
	}
	h = strings.TrimSpace(h)
	if h == "" {
		return defaultFallbackHostname
	}
	return h
}

func activeIPv4Addresses() []string {
	ips := make([]string, 0)
	ifaces, err := net.Interfaces()
	if err != nil {
		return ips
	}

	seen := make(map[string]struct{})
	for _, iface := range ifaces {
		if iface.Flags&net.FlagUp == 0 || iface.Flags&net.FlagLoopback != 0 {
			continue
		}
		addrs, err := iface.Addrs()
		if err != nil {
			continue
		}
		for _, addr := range addrs {
			var ip net.IP
			switch v := addr.(type) {
			case *net.IPNet:
				ip = v.IP
			case *net.IPAddr:
				ip = v.IP
			}
			if ip == nil {
				continue
			}
			v4 := ip.To4()
			if v4 == nil || v4.IsLoopback() || v4.IsUnspecified() {
				continue
			}
			s := v4.String()
			if _, ok := seen[s]; !ok {
				seen[s] = struct{}{}
				ips = append(ips, s)
			}
		}
	}

	sort.Strings(ips)
	return ips
}

func canChangeHostname() bool {
	info, err := os.Stat(hostnameHelperPath)
	if err != nil || info.IsDir() {
		return false
	}

	dirInfo, err := os.Stat(desiredHostnameDir)
	if err != nil || !dirInfo.IsDir() {
		return false
	}

	probe, err := os.CreateTemp(desiredHostnameDir, ".redberry-write-check-*")
	if err != nil {
		return false
	}
	probePath := probe.Name()
	_ = probe.Close()
	_ = os.Remove(probePath)
	return true
}

func writeDesiredHostname(hostname string) error {
	target := filepath.Join(desiredHostnameDir, desiredHostnameFile)
	tmp, err := os.CreateTemp(desiredHostnameDir, ".desired-hostname-*")
	if err != nil {
		return err
	}
	tmpPath := tmp.Name()
	cleanup := true
	defer func() {
		if cleanup {
			_ = os.Remove(tmpPath)
		}
	}()

	if _, err := tmp.WriteString(hostname + "\n"); err != nil {
		_ = tmp.Close()
		return err
	}
	if err := tmp.Chmod(0o640); err != nil {
		_ = tmp.Close()
		return err
	}
	if err := tmp.Sync(); err != nil {
		_ = tmp.Close()
		return err
	}
	if err := tmp.Close(); err != nil {
		return err
	}
	if err := os.Rename(tmpPath, target); err != nil {
		return err
	}
	cleanup = false
	return nil
}

func waitForHostnameApplied(r *http.Request, desired string) bool {
	if strings.EqualFold(currentHostname(), desired) {
		return true
	}

	timer := time.NewTimer(hostnamePollTimeout)
	defer timer.Stop()

	ticker := time.NewTicker(hostnamePollInterval)
	defer ticker.Stop()

	for {
		select {
		case <-r.Context().Done():
			return strings.EqualFold(currentHostname(), desired)
		case <-timer.C:
			return strings.EqualFold(currentHostname(), desired)
		case <-ticker.C:
			if strings.EqualFold(currentHostname(), desired) {
				return true
			}
		}
	}
}
