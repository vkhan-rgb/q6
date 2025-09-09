import { storage } from "./storage";

class AutoFreezeService {
  private intervalId: NodeJS.Timeout | null = null;
  private isRunning = false;
  
  // Check for accounts to freeze every 24 hours
  private readonly CHECK_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

  start() {
    if (this.isRunning) {
      console.log('Auto-freeze service is already running');
      return;
    }

    console.log('Starting auto-freeze service...');
    this.isRunning = true;
    
    // Delay initial run by 30 seconds to let the database properly initialize
    setTimeout(() => {
      this.runAutoFreeze();
    }, 30000);
    
    // Set up interval to check every 24 hours
    this.intervalId = setInterval(() => {
      this.runAutoFreeze();
    }, this.CHECK_INTERVAL);
    
    console.log(`Auto-freeze service started. First check in 30 seconds, then every 24 hours.`);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log('Auto-freeze service stopped');
  }

  async runAutoFreeze() {
    try {
      console.log('Running auto-freeze check...');
      
      // Get accounts that should be frozen (trial expired, not already frozen)
      const accountsToFreeze = await storage.getAccountsForAutoFreeze();
      
      console.log(`Found ${accountsToFreeze.length} accounts eligible for auto-freeze`);
      
      let frozenCount = 0;
      
      for (const account of accountsToFreeze) {
        try {
          // Freeze the account
          const success = await storage.freezeAccount(account.id);
          
          if (success) {
            frozenCount++;
            console.log(`Auto-frozen account: ${account.email} (${account.id})`);
            
            // Create notification for user about frozen account
            await storage.createNotification({
              title: "Account Automatically Frozen",
              message: "Your account has been automatically frozen because your trial period has expired. Please contact support to upgrade your subscription.",
              type: "warning",
              userId: account.id,
              isGlobal: false,
              isRead: false
            });
            
            console.log(`Notification sent to user ${account.id} for frozen account`);
          } else {
            console.error(`Failed to freeze account: ${account.email} (${account.id})`);
          }
        } catch (error) {
          console.error(`Error freezing account ${account.id}:`, error);
        }
      }
      
      console.log(`Auto-freeze check completed. ${frozenCount} accounts frozen.`);
      
      // Also check for accounts that should be automatically unfrozen
      await this.runAutoUnfreeze();
      
    } catch (error) {
      console.error('Error in auto-freeze service:', error);
    }
  }
  
  async runAutoUnfreeze() {
    try {
      console.log('Checking for accounts to auto-unfreeze...');
      
      // Get frozen accounts that have an unfreezeAt date that has passed
      const frozenAccounts = await storage.getFrozenAccounts();
      const now = new Date();
      
      let unfrozenCount = 0;
      
      for (const account of frozenAccounts) {
        if (account.unfreezeAt && new Date(account.unfreezeAt) <= now) {
          try {
            const success = await storage.unfreezeAccount(account.id, 30); // Extend by 30 days
            
            if (success) {
              unfrozenCount++;
              console.log(`Auto-unfrozen account: ${account.email} (${account.id})`);
              
              // Create notification for user about unfrozen account
              await storage.createNotification({
                title: "Account Automatically Unfrozen",
                message: "Your account has been automatically unfrozen as scheduled. Subscription extended by 30 days.",
                type: "success",
                userId: account.id,
                isGlobal: false,
                isRead: false
              });
              
              console.log(`Notification sent to user ${account.id} for unfrozen account`);
            } else {
              console.error(`Failed to unfreeze account: ${account.email} (${account.id})`);
            }
          } catch (error) {
            console.error(`Error unfreezing account ${account.id}:`, error);
          }
        }
      }
      
      console.log(`Auto-unfreeze check completed. ${unfrozenCount} accounts unfrozen.`);
      
    } catch (error) {
      console.error('Error in auto-unfreeze check:', error);
    }
  }

  // Method to manually trigger auto-freeze (useful for testing)
  async manualTrigger() {
    if (!this.isRunning) {
      console.log('Auto-freeze service is not running. Starting service first.');
      this.start();
    }
    
    await this.runAutoFreeze();
  }

  getStatus() {
    return {
      isRunning: this.isRunning,
      checkInterval: this.CHECK_INTERVAL,
      nextCheck: this.intervalId ? new Date(Date.now() + this.CHECK_INTERVAL) : null
    };
  }
}

// Create and export a singleton instance
export const autoFreezeService = new AutoFreezeService();

// Auto-start the service when the module is imported
if (process.env.NODE_ENV !== 'test') {
  autoFreezeService.start();
}