import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import pickle
import os

class PlatformClassifier:
    """ML model to classify and discover platforms relevant to cyber incidents"""
    
    def __init__(self):
        self.vectorizer = TfidfVectorizer(max_features=1000, ngram_range=(1, 3))
        self.classifier = RandomForestClassifier(n_estimators=100, random_state=42)
        self.is_trained = False
        
    def prepare_features(self, text_data):
        """Extract features from text data"""
        return self.vectorizer.fit_transform(text_data)
    
    def train(self, training_data, labels):
        """
        Train the classifier
        training_data: list of text descriptions/content from platforms
        labels: binary labels (1 for relevant, 0 for not relevant)
        """
        X = self.vectorizer.fit_transform(training_data)
        X_train, X_test, y_train, y_test = train_test_split(
            X, labels, test_size=0.2, random_state=42
        )
        
        self.classifier.fit(X_train, y_train)
        accuracy = self.classifier.score(X_test, y_test)
        self.is_trained = True
        
        return {
            'accuracy': accuracy,
            'train_samples': len(X_train),
            'test_samples': len(X_test)
        }
    
    def predict(self, text_data):
        """Predict if a platform is relevant"""
        if not self.is_trained:
            raise ValueError("Model not trained yet")
        
        X = self.vectorizer.transform([text_data])
        prediction = self.classifier.predict(X)[0]
        probability = self.classifier.predict_proba(X)[0]
        
        return {
            'is_relevant': bool(prediction),
            'confidence': float(max(probability))
        }
    
    def save_model(self, filepath):
        """Save the trained model"""
        model_data = {
            'vectorizer': self.vectorizer,
            'classifier': self.classifier,
            'is_trained': self.is_trained
        }
        with open(filepath, 'wb') as f:
            pickle.dump(model_data, f)
    
    def load_model(self, filepath):
        """Load a trained model"""
        if os.path.exists(filepath):
            with open(filepath, 'rb') as f:
                model_data = pickle.load(f)
            self.vectorizer = model_data['vectorizer']
            self.classifier = model_data['classifier']
            self.is_trained = model_data['is_trained']
            return True
        return False

def get_training_data():
    """
    Generate initial training data for platform classification
    This includes examples of relevant and non-relevant platforms
    """
    relevant_platforms = [
        "cybersecurity forum discussing latest vulnerabilities and exploits",
        "paste site with leaked credentials and database dumps",
        "security researcher blog about APT groups and malware analysis",
        "twitter account sharing threat intelligence and IOCs",
        "github repository with security tools and exploit code",
        "dark web forum discussing cyber attacks and data breaches",
        "security news website covering Indian cyber incidents",
        "telegram channel sharing hacking tutorials and tools",
        "reddit cybersecurity community discussing threats",
        "vulnerability disclosure platform with CVE details"
    ]
    
    non_relevant_platforms = [
        "cooking recipe website with food tutorials",
        "fashion blog about latest trends and styles",
        "sports news covering cricket and football",
        "entertainment portal with movie reviews",
        "travel blog about tourist destinations",
        "fitness website with workout routines",
        "real estate listings and property sales",
        "online shopping marketplace for electronics",
        "educational platform for learning languages",
        "weather forecast and climate information"
    ]
    
    training_texts = relevant_platforms + non_relevant_platforms
    labels = [1] * len(relevant_platforms) + [0] * len(non_relevant_platforms)
    
    return training_texts, labels

def train_initial_model():
    """Train and save the initial model"""
    classifier = PlatformClassifier()
    training_texts, labels = get_training_data()
    
    results = classifier.train(training_texts, labels)
    
    # Save the model
    os.makedirs('ml_models/saved', exist_ok=True)
    classifier.save_model('ml_models/saved/platform_classifier.pkl')
    
    return results

if __name__ == '__main__':
    print("Training platform classifier...")
    results = train_initial_model()
    print(f"Training completed with accuracy: {results['accuracy']:.2%}")
