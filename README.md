# solana-test-validator-clone

A simple CLI tool to run `solana-test-validator` with account cloning from a configuration file.

## Features

- 📋 Configure accounts to clone in a JSON file
- 🚀 Start validator with automatic account cloning
- ✅ Validate configuration before use
- 🎯 Simple and focused - just wraps `solana-test-validator`

## Installation

### Local Development (Recommended)

```bash
# 1. Install dependencies
npm install

# 2. Build the project
npm run build

# 3. Link globally (creates symlink, no need to publish)
npm run link

# Now you can use it anywhere:
solana-test-validator-clone --reset
```

### Global Installation (After Publishing)

```bash
# Global installation
npm install -g solana-test-validator-clone

# Or use with npx
npx solana-test-validator-clone --reset
```

### Development Mode (Without Linking)

```bash
# Use directly with npm scripts
npm run dev -- --reset

# Or after building
npm start -- --reset
```

## Usage

### 1. Create Configuration File

Create a `fork-config.json` file with a simple array of public keys:

```json
{
  "publicKeys": [
    "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",
    "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9ss623VQ5DA"
  ]
}
```

**Note**: In Solana, both accounts and programs are accounts, so you can include both in the `publicKeys` array.

### 2. Start Validator

Simply replace `solana-test-validator` with `solana-test-validator-clone`, and pass all your usual arguments:

```bash
# Basic usage (uses default fork-config.json)
solana-test-validator-clone

# With all solana-test-validator arguments
solana-test-validator-clone --reset --rpc-port 8899 --faucet-port 9900

# Specify custom config file
solana-test-validator-clone -c my-config.json --reset

# Clone from different network
solana-test-validator-clone --url devnet --reset

# All arguments are passed through to solana-test-validator
# We only add --clone arguments from your config file
```

### 3. Validate Configuration

```bash
solana-test-validator-clone validate
solana-test-validator-clone validate -c my-config.json
```

## Options

### Main command

- `-c, --config <path>`: Path to fork config file (default: `fork-config.json`)
- **All other arguments**: Passed directly to `solana-test-validator`

**Note**: If you don't specify `--url` and have accounts to clone, we automatically add `--url mainnet-beta` (required for cloning).

### `validate` subcommand

- `-c, --config <path>`: Path to fork config file (default: `fork-config.json`)

## How It Works

1. Reads `fork-config.json` (or specified config file)
2. Extracts all public keys from the `publicKeys` array
3. Takes all your arguments (except `--config`)
4. Adds `--clone <pubkey1> --clone <pubkey2> ...` from config
5. Adds `--url mainnet-beta` if not provided (required for cloning)
6. Executes `solana-test-validator` with all arguments

**Example transformation:**
```bash
# You run:
solana-test-validator-clone --reset --rpc-port 8899

# We execute:
solana-test-validator --clone <pubkey1> --clone <pubkey2> --url mainnet-beta --reset --rpc-port 8899
```

## Example

```bash
# Before (without this tool):
solana-test-validator --clone EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v --clone Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB --url mainnet-beta --reset

# After (with this tool):
solana-test-validator-clone --reset

# Output:
# 📖 Loading config from: /path/to/fork-config.json
# 📋 Found 3 public key(s) to clone
# 📝 Public keys to clone:
#    1. EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v
#    2. Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB
#    3. TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9ss623VQ5DA
# ℹ️  Adding --url mainnet-beta (required for cloning)
# 
# 🚀 Starting solana-test-validator...
#    Command: solana-test-validator --clone EPjFWdd5... --clone Es9vMFr... --url mainnet-beta --reset
# 
# [validator output...]
```

## Requirements

- Node.js 18+
- Solana CLI tools installed (`solana-test-validator` must be in PATH)

## License

MIT

