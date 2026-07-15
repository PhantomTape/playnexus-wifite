export interface WifiteResult {
  id: string;
  interface?: string;
  startTime: Date;
  endTime?: Date;
  duration?: number;
  networks: WifiteNetwork[];
  cracked: WifiteCracked[];
  status: 'running' | 'completed' | 'stopped' | 'error';
  progress: number;
  error?: string;
}

export interface WifiteNetwork {
  bssid: string;
  essid: string;
  channel: number;
  encryption: string;
  power: number;
  clients: number;
  handshake?: boolean;
  timestamp: Date;
}

export interface WifiteCracked {
  bssid: string;
  essid: string;
  password: string;
  method: string;
  timestamp: Date;
}

export interface WifiteOptions {
  interface?: string;
  channel?: number;
  bssid?: string;
  essid?: string;
  attack?: string;
  dict?: string;
  timeout?: number;
  kill?: boolean;
  verbose?: boolean;
}

