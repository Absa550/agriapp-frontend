import { Component, OnInit } from '@angular/core';
import { PlantDetectionService } from './services/plant-detection.service';

// Interfaces pour le typage
interface DiseaseInfo {
  name: string;
  displayName: string;
  icon: string;
  type: string;
  description: string;
  symptoms: string[];
  prevention: string[];
}

interface CropInfo {
  name: string;
  icon: string;
  description: string;
  season: string;
  cycle: string;
  details: string[];
}

interface PlantDiseases {
  [key: string]: DiseaseInfo[];
}

interface SeverityLevels {
  [key: string]: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'Détection de Maladies des Plantes';
  selectedFile: File | null = null;
  previewUrl: string | ArrayBuffer | null = null;
  detectionResult: any = null;
  loading = false;
  error: string | null = null;
  detectionType: 'plant' | 'disease' = 'disease';
  isDragOver = false;
  apiStatus: 'checking' | 'online' | 'offline' = 'checking';

  // Données pour l'affichage des cultures
  supportedCrops: CropInfo[] = [
    {
      name: 'Riz',
      icon: '🍚',
      description: 'Culture céréalière de base, sensible aux conditions hydriques',
      season: 'Humide',
      cycle: '3-6 mois',
      details: [
        'Semis en pépinière puis repiquage',
        'Maintien d\'une lame d\'eau de 5-10 cm',
        'Récolte à maturité (panicules dorées)',
        'Culture de saison humide'
      ]
    },
    {
      name: 'Oignon',
      icon: '🧅',
      description: 'Légume bulbe, sensible aux maladies fongiques et virales',
      season: 'Tempérée',
      cycle: '4-5 mois',
      details: [
        'Plantation en sol bien drainé',
        'Arrosage régulier mais sans excès',
        'Récolte lorsque les fanes jaunissent',
        'Rotation de 3-4 ans recommandée'
      ]
    },
    {
      name: 'Arachide',
      icon: '🥜',
      description: 'Légumineuse oléagineuse, résistante à la sécheresse',
      season: 'Sèche',
      cycle: '4-5 mois',
      details: [
        'Semis en ligne avec espacement 30-40 cm',
        'Irrigation modérée',
        'Récolte lorsque gousses bien formées',
        'Rotation avec céréales'
      ]
    }
  ];

  // Données pour l'affichage des maladies PAR PLANTE
  plantDiseases: PlantDiseases = {
    'arachide': [
      {
        name: 'Peanut__early_leaf_spot',
        displayName: 'Taches foliaires',
        icon: '🍂',
        type: 'fongique',
        description: 'Maladie fongique causant des taches sur les feuilles d\'arachide',
        symptoms: [
          'Taches brunes circulaires sur feuilles',
          'Jaunissement et chute des feuilles',
          'Réduction de la photosynthèse',
          'Impact sur le rendement'
        ],
        prevention: [
          'Rotation des cultures avec céréales',
          'Utilisation de variétés résistantes',
          'Traitement fongicide préventif',
          'Élimination des résidus de culture'
        ]
      },
      {
        name: 'Peanut__early_rust',
        displayName: 'Rouille',
        icon: '🟠',
        type: 'fongique',
        description: 'Rouille de l\'arachide affectant le feuillage',
        symptoms: [
          'Pustules orangées sur la face inférieure des feuilles',
          'Défoliation précoce',
          'Affaiblissement de la plante',
          'Grains de mauvaise qualité'
        ],
        prevention: [
          'Rotation culturale sur 2-3 ans',
          'Fongicides à base de triazoles',
          'Densité de plantation appropriée',
          'Surveillance précoce'
        ]
      },
      {
        name: 'Peanut__healthy_leaf',
        displayName: 'Arachide saine',
        icon: '✅',
        type: 'saine',
        description: 'Arachide en parfaite santé',
        symptoms: [
          'Feuilles vertes vigoureuses',
          'Croissance uniforme',
          'Gousses bien formées',
          'Absence de symptômes'
        ],
        prevention: [
          'Maintenir les bonnes pratiques',
          'Fertilisation équilibrée',
          'Irrigation optimale',
          'Surveillance régulière'
        ]
      }
    ],
    'oignon': [
      {
        name: 'Alternaria',
        displayName: 'Alternaria',
        icon: '🍄',
        type: 'fongique',
        description: 'Maladie fongique causant des taches brunes sur les feuilles',
        symptoms: [
          'Taches circulaires brunes avec centre clair',
          'Feuilles jaunissantes et flétrissement',
          'Croissance ralentie de la plante',
          'Pourriture possible des bulbes'
        ],
        prevention: [
          'Rotation des cultures sur 3-4 ans',
          'Éviter l\'irrigation par aspersion',
          'Utiliser des fongicides préventifs',
          'Éliminer les débris végétaux'
        ]
      },
      {
        name: 'Virosis',
        displayName: 'Virosis',
        icon: '🦠',
        type: 'virale',
        description: 'Infection virale affectant le développement de la plante',
        symptoms: [
          'Mosaïque et marbrures sur les feuilles',
          'Déformation et nanisme des plantes',
          'Bulbes déformés et de petite taille',
          'Stries chlorotiques caractéristiques'
        ],
        prevention: [
          'Contrôle des insectes vecteurs (pucerons)',
          'Utilisation de plants sains certifiés',
          'Désinfection des outils de culture',
          'Élimination des plantes infectées'
        ]
      },
      {
        name: 'Healthy',
        displayName: 'Oignon sain',
        icon: '✅',
        type: 'saine',
        description: 'Oignon en parfaite santé sans signe de maladie',
        symptoms: [
          'Feuilles vertes uniformes et dressées',
          'Croissance vigoureuse et régulière',
          'Bulbes bien formés et de taille uniforme',
          'Absence de taches ou décolorations'
        ],
        prevention: [
          'Maintenir les bonnes pratiques culturales',
          'Surveillance régulière des cultures',
          'Fertilisation équilibrée NPK',
          'Irrigation adaptée aux besoins'
        ]
      }
    ],
    'riz': [
      {
        name: 'BrownSpot',
        displayName: 'Taches brunes',
        icon: '🟤',
        type: 'fongique',
        description: 'Helminthosporiose du riz causant des taches brunes',
        symptoms: [
          'Taches brunes ovales sur les feuilles',
          'Pourriture des gaines foliaires',
          'Nanisme des plants sévèrement atteints',
          'Grains décolorés'
        ],
        prevention: [
          'Utilisation de variétés résistantes',
          'Traitement des semences',
          'Drainage efficace des parcelles',
          'Fertilisation équilibrée'
        ]
      },
      {
        name: 'LeafBlast',
        displayName: 'Blast',
        icon: '💨',
        type: 'fongique',
        description: 'Pyriculariose du riz, maladie très destructive',
        symptoms: [
          'Taches en "œil de poisson" sur feuilles',
          'Collets pourris (pourriture du collet)',
          'Échaudage des panicules',
          'Perte totale de rendement'
        ],
        prevention: [
          'Variétés résistantes certifiées',
          'Éviter les excès d\'azote',
          'Traitements fongicides préventifs',
          'Gestion de l\'eau optimale'
        ]
      },
      {
        name: 'Healthy',
        displayName: 'Riz sain',
        icon: '✅',
        type: 'saine',
        description: 'Riz en parfaite santé',
        symptoms: [
          'Plants verts vigoureux',
          'Tiges solides et dressées',
          'Panicules bien formées',
          'Absence de symptômes'
        ],
        prevention: [
          'Pratiques culturales optimales',
          'Gestion intégrée des ravageurs',
          'Fertilisation adaptée',
          'Rotation des cultures'
        ]
      }
    ]
  };

  // Niveaux de sévérité avec typage correct
  severityLevels: SeverityLevels = {
    'Élevée': 'high',
    'Modérée': 'moderate', 
    'Faible': 'low',
    'Aucune': 'none',
    'Non applicable': 'not-applicable'
  };

  constructor(private plantDetectionService: PlantDetectionService) {}

  ngOnInit(): void {
    this.checkApiStatus();
  }

  // Vérification du statut de l'API
  checkApiStatus(): void {
    this.apiStatus = 'checking';
    this.plantDetectionService.healthCheck().subscribe({
      next: (response) => {
        console.log('✅ API Status:', response);
        this.apiStatus = 'online';
      },
      error: (err) => {
        console.error('❌ API Offline:', err);
        this.apiStatus = 'offline';
        this.error = 'L\'API de détection n\'est pas accessible. Vérifiez que le serveur est démarré sur localhost:8080';
      }
    });
  }

  // Gestion des fichiers
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    this.handleFileSelection(file);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
  }

  onFileDropped(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      const file = files[0];
      this.handleFileSelection(file);
    }
  }

  private handleFileSelection(file: File): void {
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        this.error = 'Type de fichier non supporté. Utilisez JPG, JPEG ou PNG.';
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        this.error = 'Fichier trop volumineux. Taille maximale: 10MB.';
        return;
      }

      this.selectedFile = file;
      this.previewUrl = null;
      this.error = null;
      this.detectionResult = null;
      
      const reader = new FileReader();
      reader.onload = () => {
        this.previewUrl = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // Détection principale
  onDetect(): void {
    if (!this.selectedFile) {
      this.error = 'Veuillez sélectionner une image';
      return;
    }

    if (this.apiStatus === 'offline') {
      this.error = 'Impossible de contacter l\'API de détection. Vérifiez que le serveur est démarré.';
      return;
    }

    this.loading = true;
    this.error = null;
    this.detectionResult = null;

    console.log(`🔍 Lancement de la détection: ${this.detectionType}`);

    const detectionObservable = this.detectionType === 'plant' 
      ? this.plantDetectionService.detectPlant(this.selectedFile)
      : this.plantDetectionService.detectDisease(this.selectedFile);

    detectionObservable.subscribe({
      next: (result) => {
        console.log('✅ Réponse API reçue:', result);
        this.detectionResult = this.formatApiResponse(result);
        this.loading = false;
      },
      error: (err) => {
        console.error('❌ Erreur API:', err);
        this.error = this.getErrorMessage(err);
        this.loading = false;
      }
    });
  }

  private formatApiResponse(apiResponse: any): any {
    console.log('🔄 Formatage de la réponse:', apiResponse);
    return apiResponse;
  }

  private getErrorMessage(error: any): string {
    if (error.status === 0) {
      return 'Erreur de connexion. Vérifiez que le serveur API est démarré sur localhost:8080';
    } else if (error.status === 404) {
      return 'Endpoint API non trouvé. Vérifiez les URLs de votre API.';
    } else if (error.status === 413) {
      return 'Fichier trop volumineux. Taille maximale: 10MB.';
    } else if (error.status === 415) {
      return 'Type de fichier non supporté. Utilisez JPG, JPEG ou PNG.';
    } else if (error.status === 500) {
      return 'Erreur interne du serveur. Vérifiez les logs du serveur API.';
    } else if (error.error?.message) {
      return `Erreur API: ${error.error.message}`;
    } else {
      return 'Erreur inconnue lors de la communication avec l\'API';
    }
  }

  // MÉTHODES MISES À JOUR POUR MULTI-CULTURES

  getClassLabel(): string {
    if (!this.detectionResult) return '';
    
    // Si c'est une détection intelligente, utiliser display_label ou class_label
    if (this.detectionResult.display_label) {
      return this.detectionResult.display_label;
    }
    
    if (this.detectionResult.class_label) {
      return this.detectionResult.class_label;
    }

    // Fallback pour compatibilité
    const predictedClass = this.detectionResult.predicted_class;
    
    if (this.detectionType === 'plant') {
      const plantLabels = ['Arachide', 'Oignon', 'Riz'];
      return plantLabels[predictedClass] || `Plante ${predictedClass}`;
    } else {
      // Pour les maladies, essayer de déterminer la plante
      const plantType = this.detectionResult.metadata?.plant_type || 
                       this.detectionResult.plant_detected?.toLowerCase();
      
      if (plantType && this.plantDiseases[plantType]) {
        const disease = this.plantDiseases[plantType].find(d => 
          d.name === this.detectionResult.disease_detected || 
          d.displayName === this.detectionResult.disease_detected
        );
        return disease ? disease.displayName : this.detectionResult.disease_detected || 'Maladie inconnue';
      }
      
      return 'Diagnostic en cours...';
    }
  }

  getPlantName(): string {
    if (!this.detectionResult) return '';
    return this.detectionResult.plant_detected || 'Plante non identifiée';
  }

  getDiseaseName(): string {
    if (!this.detectionResult) return '';
    return this.detectionResult.disease_detected || 'Maladie non identifiée';
  }

  getConfidence(): string {
    if (!this.detectionResult) return '0%';
    const confidence = this.detectionResult.confidence || 0;
    return (confidence * 100).toFixed(1) + '%';
  }

  getClassificationResults(): any[] {
    if (!this.detectionResult) return [];

    let probabilities: number[] = [];
    let labels: string[] = [];

    if (this.detectionType === 'plant') {
      probabilities = this.detectionResult.probabilities[0] || this.detectionResult.probabilities;
      labels = ['Arachide', 'Oignon', 'Riz'];
    } else {
      probabilities = this.detectionResult.probabilities || [];
      
      // Déterminer les labels selon la plante détectée
      const plantType = this.detectionResult.metadata?.plant_type || 
                       this.detectionResult.plant_detected?.toLowerCase();
      
      if (plantType && this.plantDiseases[plantType]) {
        labels = this.plantDiseases[plantType].map(d => d.displayName);
      } else {
        // Fallback
        labels = ['Maladie A', 'Maladie B', 'Sain'];
      }
    }

    return probabilities.map((prob: number, index: number) => ({
      name: labels[index] || `Classe ${index}`,
      probability: (prob * 100).toFixed(1),
      rawProbability: prob
    })).sort((a: any, b: any) => b.rawProbability - a.rawProbability);
  }

  getHealthStatus(): string {
    if (!this.detectionResult) return 'Aucun résultat disponible';
    
    if (this.detectionType === 'plant') {
      const plantName = this.getClassLabel();
      return `${plantName} identifié avec succès. Notre système peut maintenant analyser les maladies spécifiques à cette culture.`;
    } else {
      const plantName = this.getPlantName();
      const diseaseName = this.getDiseaseName().toLowerCase();
      
      if (diseaseName.includes('sain')) {
        return `${plantName} en parfaite santé. Aucun signe de maladie détecté. La plante montre une croissance optimale et une vigueur exceptionnelle.`;
      } else {
        return `${plantName} présente des symptômes de ${diseaseName}. Une intervention est recommandée pour préserver le rendement et la qualité de la récolte.`;
      }
    }
  }

  getPreventionMethods(): string[] {
    if (!this.detectionResult) return ['Aucune recommandation disponible'];
    
    if (this.detectionType === 'plant') {
      const plantName = this.getClassLabel().toLowerCase();
      if (plantName.includes('arachide')) {
        return this.plantDiseases['arachide'][2].prevention; // Méthodes pour plante saine
      } else if (plantName.includes('oignon')) {
        return this.plantDiseases['oignon'][2].prevention;
      } else if (plantName.includes('riz')) {
        return this.plantDiseases['riz'][2].prevention;
      }
    } else {
      const plantType = this.detectionResult.metadata?.plant_type || 
                       this.detectionResult.plant_detected?.toLowerCase();
      const diseaseName = this.detectionResult.disease_detected;
      
      if (plantType && this.plantDiseases[plantType]) {
        const disease = this.plantDiseases[plantType].find(d => 
          d.name === diseaseName || d.displayName === diseaseName
        );
        if (disease) {
          return disease.prevention;
        }
      }
    }
    
    return [
      '📞 Consultez un expert agricole pour un diagnostic précis',
      '🔍 Surveillez régulièrement l\'évolution des symptômes',
      '🌱 Adoptez des pratiques culturales préventives',
      '💧 Optimisez la gestion de l\'irrigation'
    ];
  }

  getSeverityLevel(): string {
    if (!this.detectionResult || this.detectionType === 'plant') return 'Non applicable';
    
    const diseaseName = this.getDiseaseName().toLowerCase();
    const confidence = this.detectionResult.confidence || 0;
    
    if (diseaseName.includes('sain')) return 'Aucune';
    if (confidence > 0.8) return 'Élevée';
    if (confidence > 0.6) return 'Modérée';
    return 'Faible';
  }

  getAlertColor(): string {
    if (this.detectionType === 'plant') return '#4caf50';
    
    const severity = this.getSeverityLevel();
    const colors: SeverityLevels = {
      'Élevée': '#f44336', 
      'Modérée': '#ff9800',
      'Faible': '#ffc107',
      'Aucune': '#4caf50',
      'Non applicable': '#9e9e9e'
    };
    return colors[severity] || '#4caf50';
  }

  getProbabilityColor(probability: string): string {
    const prob = parseFloat(probability);
    if (prob > 70) return '#4caf50';
    if (prob > 40) return '#ff9800';
    return '#f44336';
  }

  // Obtenir les maladies pour une plante spécifique (pour l'affichage)
  getDiseasesForPlant(plantName: string): DiseaseInfo[] {
    const plantType = plantName.toLowerCase();
    return this.plantDiseases[plantType] || [];
  }
// Vérifier si une clé est valide pour les niveaux de sévérité
private isValidSeverityKey(key: string): key is keyof typeof this.severityLevels & string {
  return key in this.severityLevels;
}

  // Utilitaires
  clear(): void {
    this.selectedFile = null;
    this.previewUrl = null;
    this.detectionResult = null;
    this.error = null;
    this.loading = false;
    this.isDragOver = false;
  }

  exportReport(): void {
    if (!this.detectionResult) return;
    
    const report = {
      typeAnalyse: this.detectionType === 'plant' ? 'Classification de Culture' : 'Détection de Maladie',
      plante: this.getPlantName(),
      maladie: this.getDiseaseName(),
      resultat: this.getClassLabel(),
      confiance: this.getConfidence(),
      date: new Date().toLocaleString('fr-FR'),
      details: {
        statut: this.getHealthStatus(),
        recommandations: this.getPreventionMethods(),
        probabilites: this.getClassificationResults(),
        severite: this.getSeverityLevel()
      }
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rapport-agrotech-${new Date().getTime()}.json`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  getApiStatusText(): string {
    switch (this.apiStatus) {
      case 'online': return '✅ API Connectée';
      case 'offline': return '❌ API Hors Ligne';
      case 'checking': return '🔄 Vérification...';
      default: return '❓ Statut Inconnu';
    }
  }

  getApiStatusColor(): string {
    switch (this.apiStatus) {
      case 'online': return '#4caf50';
      case 'offline': return '#f44336';
      case 'checking': return '#ff9800';
      default: return '#9e9e9e';
    }
  }
}