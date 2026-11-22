# 🏝️ Agent Island HQ — Quartier Général 3D Multi-Agents

> **Plateforme d'immersion 3D interactive pour la gestion et le pilotage d'agents IA autonomes.**  
> Développé avec **Three.js, WebGL, React, Tailwind CSS** et packagé pour **Android via Capacitor**.  
> Design System : **Pure Liquid Glass (Glassmorphism Haut de Gamme)**.

---

## 🎯 Vision & Concept

Inspiré du Quartier Général 3D viral présenté sur TikTok, **Agent Island HQ** transpose une équipe de 15 agents IA autonomes sur une île 3D interactive dotée d'espaces dédiés :
- ☕ **Le Café d'Hector** : Espace barista, pause café et échanges d'idées.
- 🎙️ **Studio Podcast & Médias** : Enregistrements audio et interviews de l'équipe.
- 🧠 **Le Cerveau (Salle Serveurs)** : Cluster de modèles et nœuds d'inférence LLM FreeLLMAPI.
- 📦 **Dock Robots & Drones** : Logistique, robots nettoyeurs autonomes et drones de livraison par les airs.
- 🏃 **Salle de Sport & Fitness** : Tapis roulants pour la vitalité et le flow des agents.
- 🎮 **Gaming Room & Cinéma** : Écran géant simulant du gameplay GTA 6, lounge baby-foot.
- 💻 **Pôle Central des Bureaux** : Stations de dev, sessions Claude Code et Vibe Coding.
- 🔔 **Board Room (Salle du Conseil)** : Table ovale pour les réunions plénières convoquées par le **Sifflet**.

---

## 💎 Design System : Pure Liquid Glass

Conformément aux directives de design :
- **Outer Shell (Coquille Externe)** : Verre dépoli haute réfraction, `backdrop-filter: blur(20px) saturate(180%)`, bordure ultra-fine `1px solid rgba(255,255,255,0.25)` avec reflet spéculaire directionnel supérieur (`inset 0 1px 1px rgba(255,255,255,0.4)`).
- **Inner Stabilized Plate (Plaque Interne)** : Fond sombre translucide stabilisateur (`rgba(10, 15, 29, 0.65)`) pour garantir un contraste et une lisibilité parfaits du texte et du code sur fond 3D animé.
- **Double Joystick Virtuel Mobile** : Déplacement tactile gauche (avancer/reculer/strafe) et orientation caméra droite (look around).
- **Minimap Radar Circulaire** : Repérage en temps réel des coordonnées du joueur et des 15 agents.

---

## 🚀 Moteurs d'Intelligence Artificielle Connectés

- **Passerelle locale FreeLLMAPI** (`http://localhost:3001`) : 70 modèles disponibles gratuitement (Claude 3.7, DeepSeek R1, GPT-4o, Gemini 2.5).
- **Fallback Intelligent Local** : Réponses contextualisées haute fidélité pour chaque agent en cas de déconnexion réseau.

---

## 📦 Compilation & Release GitHub

Chaque version Android APK est automatiquement compilée et publiée sur le dépôt GitHub officiel sous forme de **GitHub Release** avec tag et asset `.apk`.
