#!/usr/bin/env node

import { spawn } from "child_process";
import { Command } from "commander";
import { ConfigParser } from "./config";
import * as path from "path";

const program = new Command();

program
  .name("solana-test-validator-clone")
  .description("CLI tool to run solana-test-validator with account cloning from config")
  .version("0.1.0")
  .option("-c, --config <path>", "Path to fork config file", "fork-config.json")
  .allowUnknownOption() // Allow all solana-test-validator arguments
  .allowExcessArguments(true)
  .action((options: { config?: string }) => {
    try {
      // Load configuration
      const configPath = path.resolve(options.config || "fork-config.json");
      console.log(`📖 Loading config from: ${configPath}`);
      const config = ConfigParser.loadConfig(configPath);

      // Extract public keys (accounts and programs are both accounts in Solana)
      const pubkeys = ConfigParser.extractPubkeys(config);
      const totalCount = config.publicKeys.length;

      if (totalCount === 0) {
        console.warn("⚠️  No public keys found in config, starting validator without cloning");
      } else {
        console.log(`📋 Found ${totalCount} public key(s) to clone`);

        console.log("📝 Public keys to clone:");
        config.publicKeys.forEach((pubkey, index) => {
          console.log(`   ${index + 1}. ${pubkey}`);
        });
      }

      // Get all arguments from process.argv, excluding our own
      const rawArgs = process.argv.slice(2); // Remove 'node' and script name
      const args: string[] = [];
      let urlFound = false;

      // Parse arguments and filter out our --config option
      for (let i = 0; i < rawArgs.length; i++) {
        const arg = rawArgs[i];
        
        // Skip our --config option and its value
        if (arg === "--config" || arg === "-c") {
          i++; // Skip the config path value
          continue;
        }
        
        // Skip validate command (handled separately)
        if (arg === "validate") {
          continue;
        }
        
        // Check if --url is already provided (supports --url value and --url=value formats)
        if (arg === "--url" || arg === "-u" || arg.startsWith("--url=")) {
          urlFound = true;
        }
        
        // Keep all other arguments
        args.push(arg);
      }

      // Add clone arguments (before other args, as solana-test-validator expects them early)
      const cloneArgs: string[] = [];
      for (const pubkey of pubkeys) {
        cloneArgs.push("--clone", pubkey);
      }

      // Add --url if not provided (required for cloning)
      if (!urlFound && pubkeys.length > 0) {
        cloneArgs.push("--url", "mainnet-beta");
        console.log("ℹ️  Adding --url mainnet-beta (required for cloning)");
      }

      // Combine: clone args first, then user's args
      const finalArgs = [...cloneArgs, ...args];

      // Execute solana-test-validator
      console.log("\n🚀 Starting solana-test-validator...");
      console.log(`   Command: solana-test-validator ${finalArgs.join(" ")}\n`);

      const validatorProcess = spawn("solana-test-validator", finalArgs, {
        stdio: "inherit",
        shell: false,
      });

      // Handle process exit
      validatorProcess.on("exit", (code: number | null) => {
        if (code !== null && code !== 0) {
          console.error(`\n❌ Validator exited with code ${code}`);
          process.exit(code);
        }
      });

      // Handle errors
      validatorProcess.on("error", (error: Error & { code?: string }) => {
        if (error.code === "ENOENT") {
          console.error(
            "\n❌ Error: solana-test-validator not found. Please install Solana CLI tools."
          );
          console.error("   Install: https://docs.solana.com/cli/install-solana-cli-tools");
        } else {
          console.error(`\n❌ Error starting validator: ${error.message}`);
        }
        process.exit(1);
      });

      // Handle graceful shutdown
      process.on("SIGINT", () => {
        console.log("\n🛑 Shutting down validator...");
        validatorProcess.kill("SIGTERM");
        process.exit(0);
      });

      process.on("SIGTERM", () => {
        validatorProcess.kill("SIGTERM");
        process.exit(0);
      });
    } catch (error) {
      console.error(`\n❌ Error: ${(error as Error).message}`);
      process.exit(1);
    }
  });

program
  .command("validate")
  .description("Validate configuration file")
  .option("-c, --config <path>", "Path to fork config file", "fork-config.json")
  .action((options: { config: string }) => {
    try {
      const configPath = path.resolve(options.config);
      const config = ConfigParser.loadConfig(configPath);
      
      console.log("✅ Configuration is valid");
      console.log(`   Found ${config.publicKeys.length} public key(s)`);
    } catch (error) {
      console.error(`❌ Configuration error: ${(error as Error).message}`);
      process.exit(1);
    }
  });

program.parse();

