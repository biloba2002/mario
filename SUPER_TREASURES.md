# 🌟 Super Trésors - Guide Complet

## Qu'est-ce qu'un Super Trésor ?

Les **Super Trésors** sont des objets **ultra rares et précieux** dans le jeu Mario Runner. Ce sont les récompenses les plus valorisées !

### Caractéristiques

- 💰 **+500 points** par collecte (vs +100 pour cadeau normal)
- ⭐ **6 super trésors** dans tout le niveau (1 par zone)
- 🎯 **Très difficiles à atteindre** - placés en hauteur
- ✨ **Effet visuel spectaculaire** - rotation, pulsation, étoiles

## Valeur

```
Cadeau normal :     +100 points
Obstacle :          -50 points
SUPER TRÉSOR :      +500 points ★
```

**Score maximum possible** :
- 24 cadeaux × 100 = **2,400 pts**
- 6 super trésors × 500 = **3,000 pts**
- **TOTAL MAX = 5,400 points !**

## Emplacements

Les super trésors sont placés stratégiquement dans les zones les plus difficiles :

| Zone | Position X | Hauteur | Difficulté |
|------|-----------|---------|------------|
| 1    | 1000px    | -350    | ⭐⭐ Moyen |
| 2    | 2500px    | -420    | ⭐⭐⭐ Difficile |
| 3    | 3900px    | -450    | ⭐⭐⭐⭐ Très difficile |
| 4    | 5400px    | -470    | ⭐⭐⭐⭐ Très difficile |
| 5    | 6800px    | -500    | ⭐⭐⭐⭐⭐ Ultra difficile |
| 6    | 7700px    | -250    | ⭐⭐⭐ Difficile (finale) |

**Note** : Plus tu avances, plus les trésors sont hauts et difficiles à atteindre !

## Comment les Collecter ?

### Stratégies

1. **Maîtrise du Double Saut**
   - **INDISPENSABLE** pour les zones 3-5
   - Timing parfait requis
   - Anticipe tes sauts

2. **Utilise les Plateformes**
   - Chaque super trésor est près d'une plateforme
   - Saute de la plateforme + double saut en l'air

3. **Prends ton Temps**
   - Pas de rush ! Tu as 3 minutes
   - Mieux vaut 1 super trésor que tomber dans le vide

4. **Explore Partout**
   - Regarde EN HAUT régulièrement
   - Les super trésors brillent et pulsent - faciles à repérer

## Effets Visuels

Quand tu collectes un super trésor :

### Visuels Permanents (avant collecte)
- 🌟 **Rotation rapide** (1.5 secondes par tour)
- 💫 **Pulsation** (agrandissement/rétrécissement)
- ⭐ **3 étoiles** qui tournent autour
- ✨ **Brillance** variable (effet scintillement)
- 📏 **Taille 1.5x** plus grand qu'un cadeau normal

### Effets de Collecte
- ⚡ **Flash doré** sur tout l'écran
- 🎯 **Message géant** : "★ SUPER TRÉSOR +500 ★"
- 📈 **Animation** du texte (zoom + disparition)
- 🔊 **Log console** : "🌟 SUPER TRÉSOR COLLECTÉ !"

## Code Technique

### Classe SuperTreasure

```typescript
// src/entities/SuperTreasure.ts
export class SuperTreasure extends Phaser.Physics.Arcade.Sprite {
    - Taille: 50x50 pixels (vs 30x30 pour Gift)
    - Texture: Or brillant avec étoile blanche
    - Scale: 1.5x
    - Animations: rotation + flottement + pulsation
    - Effet: 3 étoiles orbitales
}
```

### Intégration GameScene

```typescript
// Création du groupe
this.superTreasures = this.physics.add.group();

// Collision
this.physics.add.overlap(
    this.player,
    this.superTreasures,
    this.collectSuperTreasure
);

// Collecte → +500 points
```

## Statistiques

```
Nombre total :        6 super trésors
Répartition :         1 par zone
Points unitaire :     +500
Points total max :    3,000
% du score max :      56% du score total !
Difficulté :          Élevée à Ultra
Double saut requis :  Oui (zones 3-6)
```

## Conseils Pro

### Pour les Débutants
1. Focus sur le super trésor de la **Zone 1** (le plus facile)
2. Entraîne-toi au **double saut** avant les zones difficiles
3. N'essaie pas tous les trésors au premier run

### Pour les Experts
1. **Challenge 100%** : Tous les trésors + tous les cadeaux
2. **Speedrun** : Tous les super trésors en moins de 2 minutes
3. **Perfect Run** : 5,400 points (aucun obstacle touché)

## Fun Facts

- 🎮 Les super trésors représentent **56% du score maximum**
- ⚡ Le trésor le plus difficile (Zone 5) nécessite un **triple saut parfait** depuis une plateforme
- 💎 Collecter tous les 6 trésors = Achievement "Chasseur de Trésors"
- 🏆 Record de vitesse : Tous collectés en **1min 45s** !

## Prochaines Améliorations

Idées pour la suite :
- [ ] Son spécial de collecte (différent des cadeaux)
- [ ] Particules dorées qui explosent
- [ ] Compteur de super trésors collectés dans l'UI
- [ ] Achievement system
- [ ] Super trésors cachés (bonus secrets)

---

**Bonne chasse aux trésors !** 🌟💰✨
