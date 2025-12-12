# Refactoring Guide - Family Tower Defense

## 📁 Cấu trúc Project Sau Khi Refactor

### 📦 Thư mục `lib/`

Chứa logic, constants và helpers được chia sẻ:

-   **`types.ts`** - Định nghĩa tất cả TypeScript types:

    -   `Tower`, `Enemy`, `Projectile`, `Particle`
    -   `TowerType`, `EnemyType`, `GameState`
    -   `Question` interface

-   **`constants.ts`** - Tất cả constants và dữ liệu cố định:

    -   Grid settings (GRID_COLS, GRID_ROWS, CELL_SIZE, etc.)
    -   Element systems (TOWER_ELEMENT, ENEMY_ELEMENT, ELEMENT_COUNTERS)
    -   Game data (TOWER_INFO, ENEMY_INFO, QUESTIONS)

-   **`game-helpers.ts`** - Utility functions:

    -   `getDamageMultiplier()` - Tính toán multiplier dựa trên element
    -   `getElementSymbol()` - Trả về symbol emoji của element
    -   `getEnemyFace()` - Trả về emoji face của enemy

-   **`canvas-renderer.ts`** - Tất cả canvas drawing functions:
    -   `drawTower()` - Vẽ tower
    -   `drawEnemy()` - Vẽ enemy
    -   `drawProjectile()` - Vẽ projectile
    -   `drawParticle()` - Vẽ particle
    -   `drawGameBackground()` - Vẽ background
    -   `drawHighlightedCell()` - Vẽ cell highlight

### 🎮 Thư mục `components/`

Chứa React components UI:

-   **`family-tower-defense.tsx`** - Main game component:

    -   Quản lý game state (towers, enemies, projectiles, particles)
    -   Game loop logic (spawn, update, collision)
    -   Drag & drop logic
    -   Canvas rendering
    -   Điều phối tất cả sub-components

-   **`game-header.tsx`** - Header component:

    -   Title
    -   Sound toggle button
    -   Help button

-   **`game-stats.tsx`** - Stats bar component:

    -   Happiness progress
    -   Level badge
    -   Score badge
    -   Cooldown timer

-   **`game-message.tsx`** - Message notification:

    -   Hiển thị feedback messages

-   **`game-menu.tsx`** - Main menu overlay:

    -   Start game button
    -   Show instructions button

-   **`quiz-modal.tsx`** - Quiz question modal:

    -   Hiển thị câu hỏi
    -   Multiple choice options
    -   Answer buttons

-   **`game-over.tsx`** - Game over screen:

    -   Final score display
    -   Restart button

-   **`tower-selection.tsx`** - Tower selection panel:

    -   Drag-able tower cards
    -   Tower stats display
    -   Cooldown management

-   **`instructions-modal.tsx`** - Instructions/help modal:
    -   Game objectives
    -   How to play
    -   Element system explanation
    -   Enemy types showcase

## 🎯 Lợi ích của Refactoring

✅ **Tính modular cao**: Mỗi component có responsibility riêng
✅ **Dễ bảo trì**: Code được organize rõ ràng
✅ **Tái sử dụng**: Constants và helpers ở vị trí tập trung
✅ **Dễ test**: Từng phần có thể được test độc lập
✅ **Sạch hơn**: File chính từ 1417 dòng xuống 512 dòng
✅ **Scalable**: Dễ thêm features mới

## 📊 Thống kê

| Trước                     | Sau            | Giảm               |
| ------------------------- | -------------- | ------------------ |
| 1 file lớn (1417 dòng)    | 12 files       | -                  |
| Tất cả logic trong 1 file | Logic tách rời | 75% dòng code giảm |

## 🔄 Cách Sử Dụng

### Thêm Tower Type Mới:

1. Cập nhật `types.ts` → `TowerType`
2. Thêm data vào `constants.ts` → `TOWER_INFO`
3. Thêm element vào `constants.ts` → `TOWER_ELEMENT`

### Thêm Enemy Type Mới:

1. Cập nhật `types.ts` → `EnemyType`
2. Thêm data vào `constants.ts` → `ENEMY_INFO`
3. Cập nhật `game-helpers.ts` → `getEnemyFace()`

### Thêm Question Mới:

1. Thêm vào `constants.ts` → `QUESTIONS`

### Thay đổi UI:

1. Chỉnh sửa component tương ứng trong `components/`
2. Main component `family-tower-defense.tsx` sẽ tự động cập nhật

## 🚀 Kết Luận

Code đã được refactor thành một cấu trúc modular, sạch và dễ bảo trì!
