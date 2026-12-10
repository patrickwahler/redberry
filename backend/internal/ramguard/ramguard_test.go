package ramguard

import (
	"context"
	"testing"
)

type fakeMemProvider struct {
	totalMB     uint64
	availableMB uint64
	err         error
}

func (f fakeMemProvider) MemorySnapshot(context.Context) (uint64, uint64, error) {
	return f.totalMB, f.availableMB, f.err
}

func TestGuardCanStart(t *testing.T) {
	ctx := context.Background()

	tests := []struct {
		name               string
		totalMB            uint64
		availableMB        uint64
		bufferMB           uint64
		requestedMB        uint64
		runningAllocatedMB uint64
		wantAllowed        bool
		wantMaxSafe        uint64
	}{
		{
			name:               "allowed on 4GB Pi with single 2GB server",
			totalMB:            4096,
			availableMB:        3200,
			bufferMB:           512,
			requestedMB:        2048,
			runningAllocatedMB: 0,
			wantAllowed:        true,
			wantMaxSafe:        2688, // min(4096-512, 3200-512) = 2688
		},
		{
			name:               "denied when running + requested + buffer exceeds total RAM",
			totalMB:            4096,
			availableMB:        3000,
			bufferMB:           512,
			requestedMB:        2048,
			runningAllocatedMB: 2048,
			wantAllowed:        false,
			wantMaxSafe:        1536, // 4096 - 512 - 2048 = 1536
		},
		{
			name:               "denied when currently available RAM is too low despite total capacity",
			totalMB:            8192,
			availableMB:        1800,
			bufferMB:           512,
			requestedMB:        2048,
			runningAllocatedMB: 0,
			wantAllowed:        false,
			wantMaxSafe:        1288, // 1800 - 512
		},
		{
			name:               "denied when requested RAM is below 256MB minimum",
			totalMB:            4096,
			availableMB:        3500,
			bufferMB:           512,
			requestedMB:        128,
			runningAllocatedMB: 0,
			wantAllowed:        false,
			wantMaxSafe:        2988,
		},
		{
			name:               "exact boundary fit is allowed",
			totalMB:            4096,
			availableMB:        2560,
			bufferMB:           512,
			requestedMB:        2048,
			runningAllocatedMB: 1536,
			wantAllowed:        true,
			wantMaxSafe:        2048,
		},
		{
			name:               "handles underflow safely when available < buffer",
			totalMB:            1024,
			availableMB:        300,
			bufferMB:           512,
			requestedMB:        512,
			runningAllocatedMB: 0,
			wantAllowed:        false,
			wantMaxSafe:        0,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			g := New(
				fakeMemProvider{totalMB: tc.totalMB, availableMB: tc.availableMB},
				func(context.Context) uint64 { return tc.bufferMB },
			)
			dec, err := g.CanStart(ctx, tc.requestedMB, tc.runningAllocatedMB)
			if err != nil {
				t.Fatalf("CanStart() unexpected error: %v", err)
			}
			if dec.Allowed != tc.wantAllowed {
				t.Fatalf("Allowed = %v, want %v (reason: %s)", dec.Allowed, tc.wantAllowed, dec.Reason)
			}
			if dec.MaxSafeAllocatableMB != tc.wantMaxSafe {
				t.Fatalf("MaxSafeAllocatableMB = %d, want %d", dec.MaxSafeAllocatableMB, tc.wantMaxSafe)
			}
			if !dec.Allowed && dec.SuggestedAction == "" {
				t.Fatalf("expected SuggestedAction when denied, got empty string")
			}
		})
	}
}
