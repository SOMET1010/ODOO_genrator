export type NetworkStatus = 'online' | 'offline' | 'slow';

export interface NetworkStatusListener {
  (status: NetworkStatus): void;
}

class OfflineDetector {
  private static instance: OfflineDetector;
  private listeners: NetworkStatusListener[] = [];
  private currentStatus: NetworkStatus = 'online';
  private slowConnectionThreshold = 3000;

  private constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.handleOnline);
      window.addEventListener('offline', this.handleOffline);

      this.checkInitialStatus();
      this.startConnectionMonitoring();
    }
  }

  static getInstance(): OfflineDetector {
    if (!OfflineDetector.instance) {
      OfflineDetector.instance = new OfflineDetector();
    }
    return OfflineDetector.instance;
  }

  private checkInitialStatus(): void {
    if (!navigator.onLine) {
      this.updateStatus('offline');
    }
  }

  private handleOnline = (): void => {
    this.updateStatus('online');
  };

  private handleOffline = (): void => {
    this.updateStatus('offline');
  };

  private updateStatus(newStatus: NetworkStatus): void {
    if (this.currentStatus !== newStatus) {
      this.currentStatus = newStatus;
      this.notifyListeners(newStatus);
    }
  }

  private notifyListeners(status: NetworkStatus): void {
    this.listeners.forEach(listener => {
      try {
        listener(status);
      } catch (error) {
        console.error('Error in network status listener:', error);
      }
    });
  }

  private startConnectionMonitoring(): void {
    setInterval(() => {
      if (navigator.onLine) {
        this.checkConnectionSpeed();
      }
    }, 30000);
  }

  private async checkConnectionSpeed(): Promise<void> {
    try {
      const startTime = Date.now();
      const response = await fetch('/ping', {
        method: 'HEAD',
        cache: 'no-cache',
      });
      const endTime = Date.now();
      const duration = endTime - startTime;

      if (response.ok) {
        if (duration > this.slowConnectionThreshold) {
          this.updateStatus('slow');
        } else {
          this.updateStatus('online');
        }
      }
    } catch (error) {
      if (navigator.onLine) {
        this.updateStatus('slow');
      } else {
        this.updateStatus('offline');
      }
    }
  }

  addListener(listener: NetworkStatusListener): void {
    this.listeners.push(listener);
    listener(this.currentStatus);
  }

  removeListener(listener: NetworkStatusListener): void {
    this.listeners = this.listeners.filter(l => l !== listener);
  }

  getStatus(): NetworkStatus {
    return this.currentStatus;
  }

  isOnline(): boolean {
    return this.currentStatus !== 'offline';
  }

  isOffline(): boolean {
    return this.currentStatus === 'offline';
  }

  isSlow(): boolean {
    return this.currentStatus === 'slow';
  }

  setSlowConnectionThreshold(ms: number): void {
    this.slowConnectionThreshold = ms;
  }
}

export const offlineDetector = OfflineDetector.getInstance();

export function useOfflineDetection(listener: NetworkStatusListener): void {
  offlineDetector.addListener(listener);
}

export function removeOfflineDetection(listener: NetworkStatusListener): void {
  offlineDetector.removeListener(listener);
}

export function isOnline(): boolean {
  return offlineDetector.isOnline();
}

export function isOffline(): boolean {
  return offlineDetector.isOffline();
}

export function getNetworkStatus(): NetworkStatus {
  return offlineDetector.getStatus();
}
