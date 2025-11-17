# 🎓 Préparation Entretien IA - Application Web

Application web moderne pour la préparation aux entretiens avec génération de questions par intelligence artificielle.

## ✨ Fonctionnalités

- 🤖 **Génération automatique de questions** via OpenAI GPT-4
- ⏱️ **Timer intelligent** (30s pour QCM, 60s pour questions ouvertes)
- 🎯 **Évaluation par IA** des réponses ouvertes
- 📊 **Rapport détaillé** avec corrections et feedback
- 🎨 **Interface moderne** responsive et animée
- 🔄 **Mode entraînement** illimité

## 🚀 Installation

### 1. Installer les dépendances

```bash
pip install -r requirements.txt
```

### 2. Configurer la clé API OpenAI

```bash
# Linux/Mac
export OPENAI_API_KEY="votre_clé_api_ici"

# Windows (PowerShell)
$env:OPENAI_API_KEY="votre_clé_api_ici"

# Ou créer un fichier .env
echo "OPENAI_API_KEY=votre_clé_api_ici" > .env
```

### 3. Lancer l'application

```bash
python app.py
```

L'application sera accessible sur : **http://localhost:5000**

## 📁 Structure du projet

```
├── app.py                 # Backend Flask
├── templates/
│   └── index.html        # Page HTML principale
├── static/
│   ├── css/
│   │   └── style.css     # Styles CSS
│   └── js/
│       └── app.js        # Logique frontend JavaScript
├── requirements.txt       # Dépendances Python
└── README.md             # Documentation
```

## 🎮 Utilisation

1. **Entrez votre domaine** (ex: "Développement Web", "Marketing Digital")
2. **Cliquez sur "Commencer"** - Les questions sont générées automatiquement
3. **Répondez aux questions** dans le temps imparti
4. **Consultez vos résultats** avec corrections détaillées et feedback IA
5. **Recommencez** autant de fois que nécessaire

## 🛠️ Technologies utilisées

### Backend
- **Flask** - Framework web Python
- **OpenAI API** - Génération et évaluation des questions
- **Flask-CORS** - Gestion des requêtes cross-origin

### Frontend
- **HTML5/CSS3** - Structure et design
- **JavaScript ES6+** - Logique interactive
- **Fetch API** - Communication avec le backend
- **CSS Animations** - Transitions fluides

## 🎨 Fonctionnalités avancées

### Évaluation intelligente
- **QCM** : Validation stricte des réponses
- **Questions ouvertes** : Évaluation contextuelle par GPT-4
- **Feedback personnalisé** : Explications sur chaque réponse

### Interface utilisateur
- **Design glassmorphism** moderne
- **Animations fluides** et transitions
- **Responsive** - Compatible mobile/tablette/desktop
- **Timer visuel** avec alerte avant expiration

### Performance
- **Génération asynchrone** - Pas de blocage de l'interface
- **Gestion d'erreurs** robuste
- **Optimisation des requêtes** API

## 🔧 Configuration avancée

### Modifier le nombre de questions

Dans `app.py`, ligne 28 :
```python
Génère 5 questions d'entretien...  # Changer le nombre ici
```

### Ajuster les durées du timer

Dans `static/js/app.js`, ligne 165 :
```javascript
const duration = question.type.toLowerCase() === 'qcm' ? 30 : 60;  // Modifier ici
```

### Changer le modèle OpenAI

Dans `app.py`, ligne 37 :
```python
model="gpt-4o-mini",  # Utiliser "gpt-4" pour plus de qualité
```

## 🐛 Résolution de problèmes

### Erreur "API Key non valide"
- Vérifiez que votre clé OpenAI est correcte
- Assurez-vous d'avoir des crédits disponibles sur votre compte OpenAI

### Le serveur ne démarre pas
```bash
# Vérifier que le port 5000 n'est pas utilisé
lsof -i :5000

# Ou changer le port dans app.py
app.run(debug=True, host='0.0.0.0', port=8000)
```

### Questions mal formatées
- Vérifier la connexion internet
- L'API OpenAI peut parfois retourner des formats variables
- Le code gère déjà les cas courants avec regex

## 📝 Améliorations futures

- [ ] Base de données pour historique des sessions
- [ ] Authentification utilisateur
- [ ] Export PDF des résultats
- [ ] Mode multijoueur/compétition
- [ ] Statistiques de progression
- [ ] Support multilingue
- [ ] Mode vocal (speech-to-text)

## 📄 Licence

Projet libre d'utilisation pour l'apprentissage et la formation.

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou proposer une pull request.

---

**Développé avec ❤️ et IA**
