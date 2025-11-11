# Better Roll Tables - Migration & Modernization TODO

## Package Overview
**Better Roll Tables** is a FoundryVTT module that enhances roll table functionality. Based on the codebase structure, it appears to support multiple table types:

- **Better Tables** (`src/scripts/tables/better/`) - Core enhanced roll table functionality
- **Loot Tables** (`src/scripts/tables/loot/`) - Loot generation system
- **Harvest Tables** (`src/scripts/tables/harvest/`) - Harvesting integration
- **Story Tables** (`src/scripts/tables/story/`) - Story/text generation with Chartopia support
- **Actor List Management** (`src/scripts/apps/actor-list/`) - Managing actors for loot distribution
- **Compendium Tools** (`src/scripts/apps/compendium-to-rolltable/`) - Converting compendiums to roll tables

*Note: README and wiki are outdated - actual features determined from codebase analysis*

## Main Migration Tasks

### 🔄 Application V2 Conversions (Critical Priority)
These classes need to be converted from legacy Foundry applications to ApplicationV2:

- [x] **BRTActorList** (`src/scripts/apps/actor-list/brt-actor-list.ts`)
  - Currently extends `FormApplication` → Convert to `ApplicationV2`
  - Handles party/actor list management for loot distribution
  - Update render patterns and event handling

- [ ] **RichResultEdit** (`src/scripts/core/brt-result-editor.ts`)
  - Currently extends `DocumentSheet` → Convert to `ApplicationV2`
  - ProseMirror rich text editor for table results
  - Critical for story table functionality

- [ ] **CompendiumToRollTableDialog** (`src/scripts/apps/compendium-to-rolltable/compendium-to-rollTable-dialog.ts`)
  - Currently extends `Dialog` → Convert to `DialogV2`
  - Converts compendium contents to roll tables
  - Update dialog configuration and callbacks

### 🎲 Core Rolling System (High Priority)
The heart of all table functionality - currently broken:

- [ ] **BetterRollTable Engine** (`src/scripts/core/brt-table.ts`)
  - Main rolling logic with advanced options
  - Multiple rolls, distinct results, percentage mode
  - Recursive rolling on nested tables
  - DC/skill check system for harvest tables

- [ ] **Result Processing** (`src/scripts/core/brt-table-results.ts`)
  - Result stacking with BRT logic
  - Currency generation and management
  - Item quantity calculations

- [ ] **Rolling Options System**
  - Roll mode control (GM, blind, self)
  - Formula-based roll amounts (e.g., "3d4")
  - Distinct result prevention
  - Keep rolling behavior

### 🎨 Table Type Implementations (High Priority)
Each table type has specialized functionality that needs restoration:

#### Better Tables
- [ ] **Better Table Config** (`src/scripts/tables/better/brt-rolltable-config.ts`)
  - Enhanced table sheet with drag & drop
  - Weight normalization system
  - Custom result properties (names, icons, quantities)

- [ ] **Better Table Helpers** (`src/scripts/tables/better/brt-helper.ts`)
  - Core better table logic
  - Result customization handling

- [ ] **Better Chat Cards** (`src/scripts/tables/better/brt-chat-card.ts`)
  - Specialized chat output
  - Reroll/open button integration

#### Loot Tables
- [ ] **Loot Table Config** (`src/scripts/tables/loot/loot-rolltable-config.ts`)
  - Loot-specific configuration interface
  - Currency string management

- [ ] **Loot Generation System** (`src/scripts/tables/loot/loot-helpers.ts`)
  - Item Piles integration
  - Token to loot pile conversion
  - Actor loot distribution
  - Currency generation with formulas

- [ ] **Loot Chat Cards** (`src/scripts/tables/loot/loot-chat-card.ts`)
  - Loot-specific chat formatting
  - Currency display

#### Harvest Tables
- [ ] **Harvest Table Config** (`src/scripts/tables/harvest/harvest-rolltable-config.ts`)
  - Monster harvesting interface
  - DC and skill configuration

- [ ] **Harvest System** (`src/scripts/tables/harvest/harvest-helpers.ts`)
  - Better Harvesting module integration
  - Source reference matching (monster name → table)
  - DC-based result filtering
  - Multi-skill support

- [ ] **Harvest Chat Cards** (`src/scripts/tables/harvest/harvest-chat-card.ts`)
  - Harvest-specific output formatting

#### Story Tables
- [ ] **Story Table Config** (`src/scripts/tables/story/story-rolltable-config.ts`)
  - Story generation interface
  - Text result management

- [ ] **Story Generation** (`src/scripts/tables/story/story-helpers.ts`)
  - Chartopia API integration
  - Story building logic
  - Boolean condition system

- [ ] **Story Chat Cards** (`src/scripts/tables/story/story-chat-card.ts`)
  - Narrative-focused output

### 🔌 Compendium Integration (Medium Priority)
Tools for working with compendiums - currently non-functional:

- [ ] **Compendium to Table Conversion** (`src/scripts/apps/compendium-to-rolltable/compendium-to-rollTable-helpers.ts`)
  - Generate tables from compendium contents
  - Weight predicate system
  - Filter support

- [ ] **Roll from Compendium** (`src/scripts/apps/roll-from-compendium-as-rolltable/roll-from-compendium-as-rolltable-helpers.ts`)
  - Direct rolling without creating persistent tables

- [ ] **Special Harvester Dialog** (`src/scripts/apps/compendium-to-rolltable/compendium-to-rollTable-dialog-special-harvest-.ts`)
  - Specialized harvester integration

### 🎭 Actor List System (Medium Priority)
Party management functionality:

- [ ] **Actor List Management** (`src/scripts/apps/actor-list/brt-actor-list.ts`)
  - Party/group actor management
  - Currency tracking across actors
  - Bulk result distribution

- [ ] **Roll Table to Actor** (`src/scripts/apps/rolltable-to-actor/rolltable-to-actor-helpers.ts`)
  - Add table results directly to actor inventories
  - Item data conversion system

### 🌐 Socket/Multiplayer System (Medium Priority)
Synchronization across clients:

- [ ] **Socket Communication** (`src/scripts/socket.ts`)
  - GM-controlled rolling
  - Client synchronization
  - Permission handling

### 🏗️ Handlebars to Svelte Conversion (Medium Priority)
UI modernization:

- [ ] **Main Table Config Template** (`src/templates/sheet/brt-roll-table-config.hbs`)
  - Shared template used by all table types
  - Convert to Svelte with reactive state
  - Drag & drop functionality
  - Rich text integration

### ⚡ TypeScript Type Fixes (Ongoing)
Add proper typing throughout:

- [ ] **Core System Types**
  - `src/scripts/core/brt-table.ts` - Rolling engine types
  - `src/scripts/core/brt-table-results.ts` - Result data structures
  - `src/scripts/core/utils.ts` - Utility function types

- [ ] **Table Type Implementation Types**
  - All `*-helpers.ts` files need proper business logic types
  - All `*-chat-card.ts` files need chat message types
  - All `*-rolltable-config.ts` files need configuration types

- [ ] **Integration Layer Types**
  - `src/scripts/lib/item-piles-helpers.ts` - Item Piles integration
  - `src/scripts/lib/compendiums-helpers.ts` - Compendium handling
  - `src/scripts/lib/retrieve-helpers.ts` - Data retrieval
  - `src/scripts/lib/inline-roll-cmd-helpers.ts` - Inline rolling

- [ ] **API and Settings Types**
  - `src/scripts/API.ts` - Public API surface
  - `src/scripts/settings.ts` - Configuration system
  - `src/scripts/better-tables.ts` - Main integration class

### 🔧 Infrastructure & Build System

- [ ] **Module Configuration**
  - Update `src/module.json` esmodules path (currently points to deleted `module.js`)
  - Should point to compiled TypeScript output

- [ ] **Build System Verification**
  - Ensure Vite build correctly handles all TypeScript files
  - Verify Svelte compilation works with existing components
  - Test module loading in Foundry V13

### 🧪 Testing & Validation

- [ ] **Feature Testing**
  - Test loot generation functionality
  - Verify story table generation works
  - Check harvest table integration
  - Validate compendium import features
  - Test actor list management

- [ ] **Integration Testing**
  - Test with required modules (socketlib, item-piles)
  - Verify Chartopia API integration still works
  - Test multilingual support (DE, EN, KO, PT-BR, ES-ES, FR, PL)

### 📚 Documentation Updates

- [ ] **Code Documentation**
  - Add JSDoc comments to public API methods
  - Document complex business logic
  - Add type annotations for better IDE support

- [ ] **API Documentation**
  - Update `wiki/api/api.md` if API changes during migration
  - Document any breaking changes
  - **Note**: Existing docs may be outdated, verify against actual implementation

## Implementation Priority

### Phase 1: Critical Foundry V13 Compatibility
1. **Application V2 Conversions** - Required for basic functionality
2. **Core Rolling System** - The heart of all features
3. **Table Type Implementations** - Each specialized table type

### Phase 2: Feature Restoration
4. **Compendium Integration** - Table generation from compendiums
5. **Actor List System** - Party management features
6. **Socket/Multiplayer System** - Client synchronization

### Phase 3: Modernization
7. **Handlebars to Svelte Conversion** - UI modernization
8. **TypeScript Type Fixes** - Development experience improvements

### Phase 4: Polish
9. **Testing and Validation** - Ensure all features work
10. **Documentation Updates** - Reflect actual functionality

## Estimated Scope
- **~40 TypeScript files** need type fixes
- **3 major Application classes** need V2 conversion
- **5 table types** with specialized functionality each
- **4 chat card types** with unique formatting
- **Multiple integration systems** (Item Piles, Harvesting, Chartopia)
- **Extensive API surface** for macro/module compatibility

This represents a significant modernization effort touching nearly every aspect of the module.

## Notes

- All Svelte files in the current codebase are new additions and should be ignored during migration planning
- The module targets Foundry V13 (minimum/verified/maximum: 13)
- Module depends on socketlib and item-piles modules
- Rich text editing functionality needs special attention during ApplicationV2 conversion
- Weight normalization and drag-drop features are core functionality that must be preserved

## Current Development Environment

- TypeScript 5.9.2
- Svelte 5.38.1
- Vite 7.1.7 for building
- ESLint and Prettier for code quality
- Foundry CLI tools for development
