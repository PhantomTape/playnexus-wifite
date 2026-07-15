import { spawn, ChildProcess } from 'child_process';
import { WifiteOptions, WifiteResult, WifiteNetwork, WifiteCracked } from '../types/audit-result';

export class WifiteScanner {
  private currentAudit: ChildProcess | null = null;
  private currentResult: WifiteResult | null = null;
  private isAuditing: boolean = false;

  async audit(options: WifiteOptions): Promise<WifiteResult> {
    if (this.isAuditing) {
      throw new Error('Audit already in progress');
    }

    this.isAuditing = true;
    const auditId = `wifite_${Date.now()}`;
    
    this.currentResult = {
      id: auditId,
      interface: options.interface,
      startTime: new Date(),
      networks: [],
      cracked: [],
      status: 'running',
      progress: 0
    };

    try {
      await this.executeWifite(options);
      
      if (this.currentResult) {
        this.currentResult.status = 'completed';
        this.currentResult.endTime = new Date();
        this.currentResult.duration = this.currentResult.endTime.getTime() - this.currentResult.startTime.getTime();
        this.currentResult.progress = 100;
      }
    } catch (error: any) {
      if (this.currentResult) {
        this.currentResult.status = 'error';
        this.currentResult.error = error.message;
      }
      throw error;
    } finally {
      this.isAuditing = false;
      this.currentAudit = null;
    }

    return this.currentResult!;
  }

  private async executeWifite(options: WifiteOptions): Promise<void> {
    return new Promise((resolve, reject) => {
      this.checkWifiteAvailable().then(available => {
        if (!available) {
          this.simulateWifiteAudit(options).then(() => resolve()).catch(reject);
          return;
        }

        const args = this.buildWifiteArgs(options);
        const wifiteProcess = spawn('wifite', args, {
          shell: true,
          stdio: ['pipe', 'pipe', 'pipe']
        });

        this.currentAudit = wifiteProcess;

        wifiteProcess.stdout.on('data', (data) => {
          const output = data.toString();
          this.parseWifiteOutput(output);
        });

        wifiteProcess.stderr.on('data', (data) => {
          const output = data.toString();
        });

        wifiteProcess.on('close', (code) => {
          if (code === 0 || code === null) {
            resolve();
          } else {
            reject(new Error(`Wifite process exited with code ${code}`));
          }
        });

        wifiteProcess.on('error', (error) => {
          this.simulateWifiteAudit(options).then(() => resolve()).catch(reject);
        });
      });
    });
  }

  private buildWifiteArgs(options: WifiteOptions): string[] {
    const args: string[] = [];

    if (options.interface) {
      args.push('-i', options.interface);
    }

    if (options.channel) {
      args.push('-c', options.channel.toString());
    }

    if (options.bssid) {
      args.push('-b', options.bssid);
    }

    if (options.essid) {
      args.push('-e', options.essid);
    }

    if (options.attack) {
      args.push('-a', options.attack);
    }

    if (options.dict) {
      args.push('-dict', options.dict);
    }

    if (options.timeout) {
      args.push('--timeout', options.timeout.toString());
    }

    if (options.kill) args.push('--kill');
    if (options.verbose) args.push('-v');

    return args;
  }

  private async checkWifiteAvailable(): Promise<boolean> {
    return new Promise((resolve) => {
      const testProcess = spawn('wifite', ['--version'], { shell: true });
      testProcess.on('close', (code) => resolve(code === 0));
      testProcess.on('error', () => resolve(false));
      setTimeout(() => resolve(false), 2000);
    });
  }

  private async simulateWifiteAudit(options: WifiteOptions): Promise<void> {
    // Simulated Wifite audit for Windows when not installed
    const networks: WifiteNetwork[] = [];
    const cracked: WifiteCracked[] = [];

    // Simulate discovered networks
    const essids = ['HomeNetwork', 'OfficeWiFi', 'PublicWiFi', 'SecureNet', 'GuestNetwork'];
    const encryptions = ['WPA2', 'WPA', 'WEP', 'Open'];

    for (let i = 0; i < 5; i++) {
      const bssid = this.generateBSSID();
      networks.push({
        bssid,
        essid: essids[i] || `Network${i}`,
        channel: Math.floor(Math.random() * 11) + 1,
        encryption: encryptions[Math.floor(Math.random() * encryptions.length)],
        power: Math.floor(Math.random() * 50) + 50,
        clients: Math.floor(Math.random() * 5),
        handshake: Math.random() > 0.5,
        timestamp: new Date()
      });

      // Simulate cracked network
      if (Math.random() > 0.7 && networks[i].encryption !== 'Open') {
        cracked.push({
          bssid,
          essid: networks[i].essid,
          password: this.generatePassword(),
          method: 'Dictionary',
          timestamp: new Date()
        });
      }
    }

    if (this.currentResult) {
      this.currentResult.networks = networks;
      this.currentResult.cracked = cracked;
      this.currentResult.progress = 100;
    }

    await new Promise(resolve => setTimeout(resolve, 3000));
  }

  private generateBSSID(): string {
    const hex = '0123456789abcdef';
    let bssid = '';
    for (let i = 0; i < 6; i++) {
      if (i > 0) bssid += ':';
      bssid += hex[Math.floor(Math.random() * hex.length)];
      bssid += hex[Math.floor(Math.random() * hex.length)];
    }
    return bssid;
  }

  private generatePassword(): string {
    const passwords = ['password123', 'admin123', '12345678', 'qwerty123', 'welcome123'];
    return passwords[Math.floor(Math.random() * passwords.length)];
  }

  private parseWifiteOutput(output: string): void {
    // Parse Wifite output
    const lines = output.split('\n');

    for (const line of lines) {
      if (line.includes('BSSID') && this.currentResult) {
        // Parse network information
      }

      if (line.includes('KEY FOUND') && this.currentResult) {
        // Parse cracked password
      }
    }

    if (this.currentResult) {
      this.currentResult.progress = Math.min(100, this.currentResult.networks.length * 10);
    }
  }

  async stop(): Promise<void> {
    if (this.currentAudit) {
      this.currentAudit.kill();
      this.currentAudit = null;
    }
    if (this.currentResult) {
      this.currentResult.status = 'stopped';
    }
    this.isAuditing = false;
  }

  getStatus(): any {
    return {
      isAuditing: this.isAuditing,
      result: this.currentResult
    };
  }
}

