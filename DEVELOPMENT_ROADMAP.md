# Happy Pet - Development Roadmap

## Executive Summary
The Happy Pet project is a well-architected Electron desktop application for macOS with sophisticated animation capabilities using Phaser 4 and programmatic pet generation. This document outlines enhancement opportunities, technical debt, and future feature development paths.

---

## Phase 1: Technical Foundation & Optimization (Current/Immediate)

### 1.1 Performance Enhancements

#### Issue: Animation Frame Generation Overhead
**Current State:** Pet frames are generated synchronously during scene setup, creating a potential UI freeze.
- `petArtist.ts` generates 22 canvas frames per pet type on each scene initialization
- No memoization of generated frames across scene recreations
- Canvas operations are CPU-bound

**Proposed Solutions:**
1. Implement frame caching with LRU strategy:
   ```typescript
   interface FrameCache {
     [key: `${PetType}_${AnimationState}`]: HTMLCanvasElement[];
   }
   ```
2. Use Web Workers for async frame generation
3. Add frame pre-generation during app idle time

**Effort:** Medium | **Priority:** High | **ROI:** Moderate

#### Issue: Zustand Store Batching
**Current State:** Multiple state updates trigger separate re-renders
- `showBubble()` → animation state change → automatic idle return creates 3 renders

**Proposed Solutions:**
1. Utilize Zustand's built-in batching in React 18
2. Group related updates into single action:
   ```typescript
   showBubbleWithAnimation: (text, reminderType) => 
     set({ bubble, animState: 'remind' })
   ```

**Effort:** Low | **Priority:** Medium | **ROI:** High

### 1.2 Code Quality Improvements

#### Issue: Type Safety Gaps
- `window.electronAPI` access uses unsafe `any` casting in SettingsPage.tsx line 8
- No TypeScript path aliases for electron/ imports (unlike src/)
- IPC event type definitions are implicit strings

**Solutions:**
1. Create `electronAPI.d.ts` type definition file
2. Add `@electron/*` path alias to tsconfig.json
3. Create IPC channel type definitions:
   ```typescript
   // electron/types/ipc.ts
   export const IPC_CHANNELS = {
     CHANGE_PET: 'change-pet',
     UPDATE_REMINDERS: 'update-reminders',
     TRIGGER_REMINDER: 'trigger-reminder',
   } as const;
   ```

**Effort:** Low | **Priority:** High | **ROI:** High

#### Issue: Magic Strings & Constants Scattered
- Animation frame rates defined in PetScene.ts
- Reminder messages in useReminder.ts
- Time options in SettingsPage.tsx

**Solutions:**
Create centralized config file:
```typescript
// src/config/constants.ts
export const ANIMATION_CONFIG = {
  FRAME_RATES: { idle: 4, happy: 10, sleep: 3, remind: 8, walk: 6 },
  TARGET_FPS: 15,
};

export const REMINDER_DEFAULTS = {
  WATER: 30, // minutes
  EYE: 20,
  STAND: 45,
};
```

**Effort:** Low | **Priority:** Medium | **ROI:** High

---

## Phase 2: Feature Expansion

### 2.1 Pet Interaction System

#### Feature: Pet Mood System
**Description:** Track cumulative pet state influencing visual presentation
- Hunger meter affects animation playback speed
- Happiness affects random idle animations
- Tiredness changes blush/eye appearance

**Implementation:**
```typescript
interface PetMood {
  hunger: number;      // 0-100
  happiness: number;   // 0-100
  tiredness: number;   // 0-100
  lastFeedTime: number;
  lastPlayTime: number;
}
```

**Interactions:**
- Click pet → happiness +10, hunger +5
- Reminder acknowledgment → happiness +5
- No interaction > 2 hours → tiredness increases
- Hunger > 70 → animated stomach growl (new animation)

**Effort:** High | **Priority:** Medium | **ROI:** High

**Dependencies:** None - can add to existing Zustand store

---

#### Feature: Pet Customization
**Description:** Visual customization beyond pet type selection

**Scope Options (MVP → Full):**
1. **Color Variants:** Pre-defined palettes per pet (e.g., orange cat, black cat, tabby cat)
2. **Accessories:** Hats, glasses, scarves (drawn on top of base pet)
3. **Pet Names:** Custom naming with persistent storage
4. **Background Themes:** Window decoration options

**Technical Approach:**
- Extend `COLORS` configuration in petArtist.ts
- Add optional overlay rendering in drawPetBase()
- Store preferences in electron-store

**Effort:** Medium | **Priority:** Low | **ROI:** Medium

---

### 2.2 Reminder & Wellness System

#### Feature: Activity Tracking Dashboard
**Description:** Historical view of reminder responses and wellness trends

**Components:**
```typescript
interface ReminderLog {
  type: ReminderType;
  triggered: number;  // timestamp
  acknowledged: boolean;
  responseTime?: number; // ms to acknowledge
}
```

**UI Requirements:**
- New dashboard tab showing last 7 days of reminders
- Charts: reminder frequency vs. response rate
- Summary: total reminders, average response time

**Effort:** High | **Priority:** Low | **ROI:** Medium

**Dependencies:** Chart library (recharts 2.5KB gzip recommended)

---

#### Feature: Adaptive Reminder Scheduling
**Description:** Smart reminder intervals based on user behavior

**Algorithm:**
- Track response times to reminders
- If user frequently ignores water reminder → increase frequency
- If user responds quickly to stand reminder → can extend interval
- Machine learning optional: predict optimal times

**Effort:** High | **Priority:** Low | **ROI:** Medium

---

### 2.3 Integration & Extensions

#### Feature: Multiple Pet Ecosystem
**Description:** Manage multiple pets with individual states

**Architecture:**
```typescript
interface PetInstance {
  id: string;
  type: PetType;
  name: string;
  mood: PetMood;
  position: { x: number; y: number };
  windowOffset: { x: number; y: number };
}

// New store layer
const usePetManager = create<{
  pets: Record<string, PetInstance>;
  activePet: string;
  // ... actions
}>()
```

**UX Considerations:**
- Context menu → "New Pet"
- Individual windows per pet or carousel view
- Shared reminder system or per-pet reminders

**Effort:** Very High | **Priority:** Low | **ROI:** Low

**Complexity:** Requires significant refactoring of PetGame/PetScene architecture

---

#### Feature: macOS Integration
**Description:** Deeper OS integration for Mac-native experience

**Opportunities:**
1. **Touch Bar Support:** Reminder actions in Touch Bar
2. **Menu Bar:** Emoji pet icon with quick toggle
3. **Notifications:** Native macOS notifications instead of bubbles
4. **Focus Modes:** Auto-disable reminders in Focus mode
5. **Dock Tile:** Dynamic app icon showing pet mood

**Effort:** Medium | **Priority:** Medium | **ROI:** High for UX

**Implementation:** Use `electron-notifier` or native NSNotificationCenter

---

### 2.4 Content & Gamification

#### Feature: Achievement System
**Description:** Badges and milestones for user engagement

**Achievements:**
```typescript
interface Achievement {
  id: string;
  name: string;
  description: string;
  condition: (stats: UserStats) => boolean;
  icon: string;
  unlockedAt?: number;
}

const ACHIEVEMENTS = {
  FIRST_REMINDER: { id: 'first', name: 'Health Conscious', ... },
  WEEK_STREAK: { id: 'week', name: 'Weekly Champion', ... },
  ALL_PETS_OWNED: { id: 'collector', name: 'Pet Collector', ... },
};
```

**Effort:** Medium | **Priority:** Low | **ROI:** Medium (engagement)

---

#### Feature: Pet Breeding/Evolution
**Description:** Combine pets to create new species (gamification concept)

**Concept:**
- Two pets of same type could breed → variations/evolutions
- Special holiday pets (Christmas cat, Halloween rabbit, etc.)

**Effort:** High | **Priority:** Very Low | **ROI:** Low

---

## Phase 3: Platform Expansion

### 3.1 Cross-Platform Support

#### Windows Support
**Current:** macOS only via DMG packaging
**Effort:** Medium | **Priority:** Medium

**Required Changes:**
- Test Electron builds on Windows
- Update electron-builder configuration for NSIS installer
- Test transparency/window chrome on Windows
- Handle file paths (Windows backslashes)

---

#### Linux Support
**Effort:** Medium | **Priority:** Low

---

### 3.2 Web Version (Future)
**Scope:** Companion web dashboard or PWA
**Feasibility:** High (React components reusable)
**Effort:** Very High | **Priority:** Very Low

---

## Phase 4: Technical Debt & Maintenance

### 4.1 Critical Issues to Address

#### Issue: Memory Leak Potential in useWeather Hook
**Current Code:**
```typescript
// Missing abort signal handling
const response = await fetch(url);
```

**Fix:** Implement AbortController for cleanup
```typescript
const controller = new AbortController();
const response = await fetch(url, { signal: controller.signal });
// In cleanup: controller.abort()
```

**Effort:** Low | **Priority:** High | **Status:** Blocking

---

#### Issue: Missing Error Boundaries
**Current:** No React error boundary for crash recovery

**Fix:** Add error boundary component:
```typescript
// src/components/ErrorBoundary.tsx
class ErrorBoundary extends React.Component { ... }
```

**Effort:** Low | **Priority:** High

---

### 4.2 Dependencies Management

#### Upcoming Changes
- **Phaser 4.0.0:** Current version, monitor for 5.x major release
- **React 19:** Consider upgrading when stable
- **Electron 30+:** Security updates required semi-annually

**Recommended Process:**
- Monthly dependency audit via `npm outdated`
- Automated security scanning (npm audit)
- Test suite for breaking changes

---

### 4.3 Documentation Gaps

**Missing Documentation:**
1. Animation system architecture (FRAMES vs SPRITESHEET vs TEXTURE keys)
2. IPC communication protocol specification
3. State management flow diagrams
4. Pet drawing coordinate system reference
5. Build and distribution process

**Effort:** Low | **Priority:** Medium | **Benefit:** Maintainability

---

## Implementation Priority Matrix

| Feature | Effort | Impact | Timeline |
|---------|--------|--------|----------|
| Frame caching | Medium | High | Week 1-2 |
| Type safety improvements | Low | High | Week 1 |
| Constants centralization | Low | High | Week 1 |
| Mood system | High | High | Month 1 |
| Activity dashboard | High | Medium | Month 2 |
| Color variants | Medium | Medium | Month 2 |
| macOS Deep Integration | Medium | High | Month 2 |
| Multiple pets | Very High | Low | Q3 |
| Cross-platform Windows | Medium | Medium | Q2-Q3 |

---

## Quick Wins (Should Do First)

1. **Add type definitions for electronAPI** (30 min)
   - File: `src/types/electronAPI.d.ts`
   - Removes unsafe `any` casting
   
2. **Create constants centralization file** (45 min)
   - File: `src/config/constants.ts`
   - Moves magic strings to single source of truth
   
3. **Fix useWeather AbortController** (15 min)
   - Add signal handling for network cancellation
   
4. **Add error boundary component** (30 min)
   - File: `src/components/ErrorBoundary.tsx`
   - Prevents crashes from propagating

**Total Time for Quick Wins:** ~2 hours
**Quality Improvement:** ~30%

---

## Long-term Vision (12+ months)

```
Happy Pet Ecosystem
├── Desktop App (macOS → Windows → Linux)
├── Web Dashboard (analytics & customization)
├── Mobile Companion App (remote pet check-in)
├── Social Features (pet sharing, achievements)
├── Cloud Sync (cross-device pet state)
└── Plugin System (custom pet models, animations)
```

**Risk Assessment:** Increasing complexity may impact maintainability. Recommend modular architecture if pursuing multiple features.

---

## Recommendations

### For Next Sprint:
1. Implement all Phase 1 items (technical foundation)
2. Start Phase 2.1 (mood system) as proof-of-concept
3. Complete documentation gaps

### For Product Roadmap:
1. Pet mood system is highest ROI feature
2. macOS integration is quick path to polish
3. Activity tracking provides user retention signal
4. Avoid multi-pet complexity until core features stabilized

### Architecture Considerations:
- **Current Strength:** Clean separation of concerns (Phaser scene, React UI, Zustand state)
- **Scalability:** Current structure supports 2-3x feature expansion
- **Risk Area:** IPC communication becomes bottleneck if desktop features expand rapidly
- **Recommendation:** Create abstraction layer for electron communication

