#!/bin/bash

echo "🎓 Démarrage de l'application Entretien IA..."
echo ""

# Vérifier si Python est installé
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 n'est pas installé"
    exit 1
fi

# Vérifier si les dépendances sont installées
if ! python3 -c "import flask" &> /dev/null; then
    echo "📦 Installation des dépendances..."
    pip install -r requirements.txt
fi

# Vérifier la clé API
if [ -z "$OPENAI_API_KEY" ]; then
    echo "⚠️  OPENAI_API_KEY non définie"
    echo "Configurez-la avec : export OPENAI_API_KEY='votre_clé'"
    echo ""
fi

echo "🚀 Lancement du serveur Flask..."
echo "📱 Accédez à l'application sur : http://localhost:5000"
echo ""
python3 app.py
