"""
Application Flask - Backend pour le système d'entretien IA
"""
from flask import Flask, render_template, jsonify, request
from flask_cors import CORS
from openai import OpenAI
import json
import os
import re

app = Flask(__name__)
CORS(app)

# Configuration OpenAI
API_KEY = os.getenv("OPENAI_API_KEY", "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX")
client = OpenAI(api_key=API_KEY)

@app.route('/')
def index():
    """Page principale"""
    return render_template('index.html')

@app.route('/api/generer-questions', methods=['POST'])
def generer_questions():
    """Endpoint pour générer les questions"""
    try:
        data = request.json
        domaine = data.get('domaine', '')
        
        if not domaine:
            return jsonify({'error': 'Le domaine est requis'}), 400
        
        prompt = f"""
Génère 5 questions d'entretien pour le domaine '{domaine}'.
Pour chaque question :
- type: "ouverte" ou "qcm"
- question: le texte de la question
- options: (pour QCM uniquement) liste ["A) ...", "B) ...", "C) ..."]
- reponse_correcte: pour QCM la lettre (A/B/C), pour ouverte un mot-clé ou phrase courte

Retourne UNIQUEMENT un JSON valide au format :
{{"questions": [...]}}
"""
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7
        )
        
        contenu = response.choices[0].message.content.strip()
        
        # Extraction du JSON
        match = re.search(r'\{.*\}', contenu, re.DOTALL)
        if match:
            contenu = match.group(0)
        
        data = json.loads(contenu)
        questions = data.get("questions", data) if isinstance(data, dict) else data
        
        return jsonify({'questions': questions})
    
    except Exception as e:
        return jsonify({'error': f'Erreur lors de la génération: {str(e)}'}), 500

@app.route('/api/evaluer-reponse', methods=['POST'])
def evaluer_reponse():
    """Endpoint pour évaluer une réponse ouverte avec l'IA"""
    try:
        data = request.json
        question = data.get('question', '')
        reponse_user = data.get('reponse_user', '')
        reponse_correcte = data.get('reponse_correcte', '')
        
        prompt = f"""
Question d'entretien : {question}
Réponse attendue : {reponse_correcte}
Réponse du candidat : {reponse_user}

Évalue si la réponse du candidat est correcte (même si formulée différemment).
Réponds UNIQUEMENT par JSON : {{"correct": true/false, "feedback": "explication courte"}}
"""
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3
        )
        
        contenu = response.choices[0].message.content.strip()
        match = re.search(r'\{.*\}', contenu, re.DOTALL)
        if match:
            contenu = match.group(0)
        
        resultat = json.loads(contenu)
        return jsonify(resultat)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
