package ramguard

import (
	"context"
	"fmt"
)

const (
	// DefaultBufferMB is reserved for the Raspberry Pi OS kernel and RedBerry daemon.
	DefaultBufferMB uint64 = 512
	// MinInstanceRAMMB is the minimum RAM allowed for a Minecraft server instance.
	MinInstanceRAMMB uint64 = 256
)

// MemoryProvider abstracts host memory retrieval for testability.
type MemoryProvider interface {
	MemorySnapshot(ctx context.Context) (totalMB uint64, availableMB uint64, err error)
}

// BufferProvider dynamically supplies the configured OS safety buffer in MB.
type BufferProvider func(ctx context.Context) uint64

// Decision is the result of evaluating whether a Minecraft instance can safely start.
type Decision struct {
	Allowed              bool   `json:"allowed"`
	TotalMB              uint64 `json:"total_mb"`
	AvailableMB          uint64 `json:"available_mb"`
	RequiredMB           uint64 `json:"required_mb"`
	RunningAllocatedMB   uint64 `json:"running_allocated_mb"`
	BufferMB             uint64 `json:"buffer_mb"`
	MaxSafeAllocatableMB uint64 `json:"max_safe_allocatable_mb"`
	Reason               string `json:"reason"`
	SuggestedAction      string `json:"suggested_action,omitempty"`
}

// Guard prevents OOM crashes on memory-constrained Raspberry Pi hosts by
// checking RAM allocations before starting a Minecraft JVM.
type Guard struct {
	provider       MemoryProvider
	bufferProvider BufferProvider
}

// New creates a Guard using the given MemoryProvider and optional BufferProvider.
// If bufferProvider is nil, DefaultBufferMB (512 MB) is used.
func New(provider MemoryProvider, bufferProvider BufferProvider) *Guard {
	if bufferProvider == nil {
		bufferProvider = func(context.Context) uint64 { return DefaultBufferMB }
	}
	return &Guard{
		provider:       provider,
		bufferProvider: bufferProvider,
	}
}

// CanStart evaluates whether starting an instance requesting requestedMB of RAM
// is safe given currently running instances' allocated RAM (runningAllocatedMB)
// and live host memory availability.
func (g *Guard) CanStart(ctx context.Context, requestedMB uint64, runningAllocatedMB uint64) (Decision, error) {
	bufferMB := g.bufferProvider(ctx)
	if bufferMB == 0 {
		bufferMB = DefaultBufferMB
	}

	totalMB, availableMB, err := g.provider.MemorySnapshot(ctx)
	if err != nil {
		return Decision{}, fmt.Errorf("ramguard memory snapshot: %w", err)
	}

	maxFromTotal := safeSub(safeSub(totalMB, bufferMB), runningAllocatedMB)
	maxFromAvailable := safeSub(availableMB, bufferMB)
	maxSafe := min(maxFromTotal, maxFromAvailable)

	decision := Decision{
		TotalMB:              totalMB,
		AvailableMB:          availableMB,
		RequiredMB:           requestedMB,
		RunningAllocatedMB:   runningAllocatedMB,
		BufferMB:             bufferMB,
		MaxSafeAllocatableMB: maxSafe,
	}

	if requestedMB < MinInstanceRAMMB {
		decision.Allowed = false
		decision.Reason = fmt.Sprintf("Requested RAM (%d MB) is below the minimum of %d MB.", requestedMB, MinInstanceRAMMB)
		decision.SuggestedAction = fmt.Sprintf("Set this instance's RAM allocation to at least %d MB.", MinInstanceRAMMB)
		return decision, nil
	}

	// Check 1: Total allocated across running instances + requested must leave the OS buffer.
	if requestedMB > maxFromTotal {
		decision.Allowed = false
		decision.Reason = fmt.Sprintf(
			"Insufficient total RAM budget: requested %d MB + running %d MB + %d MB OS buffer exceeds %d MB total RAM.",
			requestedMB, runningAllocatedMB, bufferMB, totalMB,
		)
		decision.SuggestedAction = buildSuggestion(maxSafe, runningAllocatedMB)
		return decision, nil
	}

	// Check 2: Currently available OS RAM must cover requestedMB + OS buffer.
	if requestedMB > maxFromAvailable {
		decision.Allowed = false
		decision.Reason = fmt.Sprintf(
			"Insufficient currently available RAM: %d MB available, but %d MB is needed (%d MB server + %d MB OS buffer).",
			availableMB, requestedMB+bufferMB, requestedMB, bufferMB,
		)
		decision.SuggestedAction = buildSuggestion(maxSafe, runningAllocatedMB)
		return decision, nil
	}

	decision.Allowed = true
	decision.Reason = fmt.Sprintf(
		"Safe to start: %d MB requested fits within %d MB safe allocatable RAM (%d MB OS buffer preserved).",
		requestedMB, maxSafe, bufferMB,
	)
	return decision, nil
}

func buildSuggestion(maxSafe, runningAllocated uint64) string {
	if maxSafe >= MinInstanceRAMMB && runningAllocated > 0 {
		return fmt.Sprintf("Lower this instance's RAM to at most %d MB, or stop another running server to free memory.", maxSafe)
	}
	if maxSafe >= MinInstanceRAMMB {
		return fmt.Sprintf("Lower this instance's RAM allocation to at most %d MB.", maxSafe)
	}
	if runningAllocated > 0 {
		return "Stop another running Minecraft server or free host memory before starting this instance."
	}
	return "Free host memory or lower the configured OS RAM buffer if safe for your system."
}

func safeSub(a, b uint64) uint64 {
	if a <= b {
		return 0
	}
	return a - b
}
