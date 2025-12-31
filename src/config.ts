import * as fs from "fs";
import * as path from "path";
import { ForkConfig } from "./types";

/**
 * Configuration parser
 */
export class ConfigParser {
  /**
   * Load and parse fork configuration from JSON file
   */
  static loadConfig(configPath: string): ForkConfig {
    const resolvedPath = path.resolve(configPath);
    
    if (!fs.existsSync(resolvedPath)) {
      throw new Error(`Configuration file not found: ${resolvedPath}`);
    }

    try {
      const content = fs.readFileSync(resolvedPath, "utf-8");
      const rawConfig: any = JSON.parse(content);

      // Support both new format (publicKeys) and old format (accounts/programs) for backward compatibility
      let publicKeys: string[] = [];

      // New format: publicKeys array
      if (rawConfig.publicKeys && Array.isArray(rawConfig.publicKeys)) {
        publicKeys = rawConfig.publicKeys.filter(
          (pk: any) => typeof pk === "string" && pk.length > 0
        );
      }
      // Old format: accounts array (for backward compatibility)
      else if (rawConfig.accounts && Array.isArray(rawConfig.accounts)) {
        for (const account of rawConfig.accounts) {
          if (typeof account === "string") {
            publicKeys.push(account);
          } else if (account.pubkey && typeof account.pubkey === "string") {
            publicKeys.push(account.pubkey);
          }
        }
      }
      // Old format: programs array (for backward compatibility)
      if (rawConfig.programs && Array.isArray(rawConfig.programs)) {
        for (const program of rawConfig.programs) {
          if (typeof program === "string") {
            publicKeys.push(program);
          } else if (program.pubkey && typeof program.pubkey === "string") {
            publicKeys.push(program.pubkey);
          }
        }
      }

      // Validate
      if (publicKeys.length === 0 && (rawConfig.accounts || rawConfig.programs || rawConfig.publicKeys)) {
        throw new Error("No valid public keys found in configuration");
      }

      const config: ForkConfig = {
        publicKeys,
      };

      return config;
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error(`Invalid JSON in configuration file: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Extract all public keys from config
   */
  static extractPubkeys(config: ForkConfig): string[] {
    return config.publicKeys;
  }
}

