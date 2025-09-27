# Better Roll Tables - Actual Features Analysis

*Based on codebase analysis, not documentation*

## Core Module Features

### 🎲 Table Types
The module provides 5 distinct table types, each with specialized functionality:

1. **"none"** - Basic Foundry rolltable functionality (passthrough)
2. **"better"** - Enhanced rolltable with advanced features
3. **"loot"** - Treasure/item generation with Item Piles integration
4. **"harvest"** - Monster harvesting with Better Harvesting module integration
5. **"story"** - Text/story generation with Chartopia API support

### 🔧 Core Rolling Features

#### Advanced Rolling Options
- **Multiple Rolls**: Configure amount of rolls with formulas (e.g., "3d4" rolls)
- **Distinct Results**: Prevent duplicate results across multiple rolls
- **Keep Rolling**: Continue rolling if distinct results exceed available options
- **Percentage Mode**: Use percentage-based rolling (0.1-100%) instead of range/weight
- **Recursive Rolling**: Allow rolling on nested/child tables
- **Roll Mode Control**: Support for GM-only, blind, and self rolls

#### Result Stacking
- **BRT Logic Stacking**: Intelligent result combination like Item Piles
- **Quantity Management**: Custom quantity formulas per result
- **Currency Support**: Multiple currency types with roll formulas

#### DC/Skill System (Harvest Tables)
- **Dynamic DC**: Variable difficulty classes per result
- **Skill Checks**: Support for multiple skills (comma-separated like "nat,arc")
- **Minimum DC Calculation**: Automatic detection of lowest DC on table

### 🎨 UI/UX Enhancements

#### Custom Table Sheets
- **Drag & Drop Reordering**: Reorder table results with automatic weight normalization
- **Rich Text Editor**: ProseMirror integration for text results
- **Custom Result Properties**: Override names, icons, quantities per result
- **Hidden Results**: Results that don't show in chat until rolled
- **Percentage Display**: Visual percentage mode instead of range/weight

#### Chat Integration
- **Custom Chat Cards**: Specialized chat output for each table type
- **Reroll Buttons**: Optional buttons to reroll same table in chat
- **Open Buttons**: Quick access to table sheets from chat
- **Roll History**: Track and display rolling details

### 🎒 Loot System Features

#### Item Generation
- **Smart Loot Generation**: Integration with Item Piles for automatic token conversion
- **Actor Distribution**: Add loot directly to selected tokens/actors
- **Currency Generation**: Multiple currency types with formulas
- **Loot Actor Creation**: Automatic creation of loot-holding NPCs
- **Item Stacking**: Intelligent combining of identical items

#### Item Piles Integration
- **Token Conversion**: Convert tokens to lootable Item Pile containers
- **Single Pile Merging**: Combine multiple tokens into one loot pile
- **Container Settings**: Configure pile behavior (closed, delete when empty, etc.)

### 🌾 Harvest System Features

#### Monster Harvesting
- **Source Reference Matching**: Link tables to specific monsters by name
- **DC-Based Rolling**: Results gated behind skill check difficulties
- **Multi-Skill Support**: Single check against multiple skill types
- **Dynamic DC**: Variable difficulty based on result value
- **Integration**: Works with Better Harvesting and Looting module

### 📚 Story Generation

#### Text/Narrative Features
- **Chartopia Integration**: Connect to external story generation API
- **Rich Text Results**: Support for formatted text output
- **Story Building**: Complex narrative generation with nested tables
- **Conditional Logic**: Boolean conditions for story branching

### 🔌 Compendium Tools

#### Compendium Integration
- **Auto-Table Creation**: Generate roll tables from compendium contents
- **Weight Predicates**: Custom functions to assign weights to compendium items
- **Filter Support**: Exclude/include items based on criteria
- **Roll from Compendium**: Direct rolling without creating persistent tables

#### Context Menu Extensions
- **Compendium Context**: Right-click options on compendium entries
- **Table Context**: Enhanced rolltable directory options
- **Quick Actions**: Fast access to common operations

### ⚡ Technical Features

#### Socket/Multiplayer Support
- **GM Execution**: Roll execution on GM client for consistency
- **Socket Communication**: Synchronized rolling across clients
- **Permission Handling**: Proper user role management

#### API System
- **Comprehensive API**: Extensive JavaScript API for macro/module integration
- **Backwards Compatibility**: Maintains old API methods
- **Event Hooks**: Integration points for other modules

#### Settings & Configuration
- **Per-Table Settings**: Individual configuration per table
- **Global Settings**: Module-wide preferences
- **UI Toggles**: Control button visibility and behavior
- **Tag System**: Custom tagging for organization

### 🎭 Actor List System

#### Party Management
- **Actor Lists**: Maintain lists of actors per table
- **Currency Tracking**: Track shared currencies across party
- **Bulk Distribution**: Apply results to multiple actors
- **Header Integration**: Quick access from actor sheets

### 🔄 Advanced Table Features

#### Table Normalization
- **Weight Calculation**: Automatic weight assignment based on ranges
- **Range Management**: Smart range recalculation after reordering
- **Reset Functionality**: Reset table to original state
- **Validation**: Check for broken document references

#### Custom Result Properties
- **UUID References**: Link to any Foundry document
- **Custom Names/Icons**: Override default document display
- **Quantity Formulas**: Per-result quantity calculations
- **Journal Integration**: Link results to journal pages

## Dependencies

### Required Modules
- **socketlib**: Multiplayer synchronization
- **item-piles**: Loot generation and container management

### Optional Integrations
- **Better Harvesting and Looting**: Monster harvesting workflow
- **Chartopia**: External story generation API
- **autocomplete-inline-properties**: Enhanced form inputs

## File Structure Insights

### Table Type Organization
- Each table type has its own folder with consistent structure:
  - `*-rolltable-config.ts` - Sheet configuration
  - `*-helpers.ts` - Business logic
  - `*-chat-card.ts` - Chat output formatting

### Core Systems
- `core/brt-table.ts` - Main rolling engine
- `core/brt-table-results.ts` - Result processing
- `core/brt-result-editor.ts` - Rich text editing
- `core/utils.ts` - Utility functions

### Integration Points
- `apps/` - Dialog and form applications
- `lib/` - Shared utilities and helpers
- `socket.ts` - Multiplayer communication
- `API.ts` - Public API surface

## Migration Priorities for Feature Parity

1. **Core Rolling Engine** - The BetterRollTable class with all rolling options
2. **Table Type System** - Five distinct table types with specialized sheets
3. **Rich Result Editor** - ProseMirror integration for text editing
4. **Item Piles Integration** - Loot generation and token conversion
5. **Socket System** - Multiplayer synchronization
6. **Compendium Tools** - Table generation from compendiums
7. **Chat Cards** - Specialized output for each table type
8. **Actor List System** - Party/group management
9. **Settings System** - Per-table and global configuration
10. **API Compatibility** - Maintain existing API for macro/module compatibility