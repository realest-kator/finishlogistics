export type Locale = 'en' | 'es' | 'fr' | 'ko'

export interface TranslationDict {
  heroTitle: string
  heroSubtitle: string
  trackLabel: string
  trackBtn: string
  trackPlaceholder: string
  invalidFormat: string
  enterTrackingNumber: string
  shipNow: string
  shipNowSub: string
  shipNowDesc: string
  getQuote: string
  getQuoteSub: string
  getQuoteDesc: string
  finishBusiness: string
  finishBusinessSub: string
  finishBusinessDesc: string
  whyFinish: string
  leaderLogistics: string
  globalLeaderDesc: string
  countriesServed: string
  parcelsYear: string
  employeesWordwide: string
  yearsExperience: string
  airFreight: string
  airFreightDesc: string
  oceanFreight: string
  oceanFreightDesc: string
  roadLogistics: string
  roadLogisticsDesc: string
  trackingResults: string
  shipmentNotFound: string
  shipmentNotFoundDesc: string
  verifyAndTry: string
  backHome: string
  currentLocation: string
  estimatedDelivery: string
  deliveredOn: string
  routeSummary: string
  trackingHistory: string
  shipper: string
  recipient: string
  package: string
  description: string
  weight: string
  dimensions: string
  declaredValue: string
  fragile: string
  shipperRef: string
  created: string
  lastUpdated: string
  yesFragile: string
  noFragile: string
  contactSupport: string
  refresh: string
  loading: string
}

export const TRANSLATIONS: Record<Locale, TranslationDict> = {
  en: {
    heroTitle: 'The World\'s Most Trusted Express Delivery Network',
    heroSubtitle: 'Track your shipments with pinpoint accuracy across 220+ countries. From Tokyo to London, Sydney to Seoul, we deliver on time, every time.',
    trackLabel: 'Enter your tracking number(s)',
    trackBtn: 'Track',
    trackPlaceholder: 'Tracking Number',
    invalidFormat: 'Invalid tracking number format',
    enterTrackingNumber: 'Please enter a tracking number to continue.',
    shipNow: 'Ship Now',
    shipNowSub: 'Find the right service',
    shipNowDesc: 'Schedule a pickup or drop off your parcel at the nearest Finish Logistics service point.',
    getQuote: 'Get a Quote',
    getQuoteSub: 'Estimate cost to share and compare',
    getQuoteDesc: 'Calculate shipping costs instantly for any destination worldwide.',
    finishBusiness: 'Finish Logistics for Business',
    finishBusinessSub: 'Corporate shipping solutions',
    finishBusinessDesc: 'Flexible express and freight solutions for businesses of all sizes.',
    whyFinish: 'Why Choose Finish Logistics',
    leaderLogistics: 'The Global Leader in Logistics',
    globalLeaderDesc: 'With a presence in over 220 countries and territories, Finish Logistics is the world\'s most trusted global shipping network, delivering time-critical shipments with unmatched speed, reliability and expertise.',
    countriesServed: 'Countries & Territories',
    parcelsYear: 'Parcels per Year',
    employeesWordwide: 'Employees Worldwide',
    yearsExperience: 'Years of Experience',
    airFreight: 'Express Air Freight',
    airFreightDesc: 'Priority air express services for time-critical cargo. Door-to-door delivery within 1-3 business days.',
    oceanFreight: 'Ocean Freight',
    oceanFreightDesc: 'Full container load (FCL) and less-than-container-load (LCL) services worldwide.',
    roadLogistics: 'Road Logistics',
    roadLogisticsDesc: 'Extensive road networks for flexible part-load and full-load solutions.',
    trackingResults: 'Finish Logistics Tracking',
    shipmentNotFound: 'Shipment Not Found',
    shipmentNotFoundDesc: 'We couldn\'t find tracking number:',
    verifyAndTry: 'Please verify the number and try again, or contact your sender to confirm the tracking ID.',
    backHome: 'Back to Homepage',
    currentLocation: 'Current location',
    estimatedDelivery: 'Estimated Delivery',
    deliveredOn: 'Delivered',
    routeSummary: 'Route Summary',
    trackingHistory: 'Tracking History',
    shipper: 'Shipper',
    recipient: 'Recipient',
    package: 'Package',
    description: 'Description',
    weight: 'Weight',
    dimensions: 'Dimensions',
    declaredValue: 'Declared Value',
    fragile: 'Fragile',
    shipperRef: 'Shipper Ref.',
    created: 'Created',
    lastUpdated: 'Last Updated',
    yesFragile: 'Yes - Handle with Care',
    noFragile: 'No',
    contactSupport: 'For queries, email Finish Logistics Support at:',
    refresh: 'Refresh',
    loading: 'Loading tracking information...',
  },
  es: {
    heroTitle: 'La Red de Entrega Urgente Más Confiable del Mundo',
    heroSubtitle: 'Rastree sus envíos con precisión milimétrica en más de 220 países. De Tokio a Londres, de Sídney a Seúl: entregamos a tiempo, siempre.',
    trackLabel: 'Ingrese su(s) número(s) de seguimiento',
    trackBtn: 'Rastrear',
    trackPlaceholder: 'Número de seguimiento',
    invalidFormat: 'Formato de seguimiento no válido',
    enterTrackingNumber: 'Ingrese un número de seguimiento para continuar.',
    shipNow: 'Enviar Ahora',
    shipNowSub: 'Encuentre el servicio adecuado',
    shipNowDesc: 'Programe una recolección o entregue su paquete en el punto de servicio Finish Logistics más cercano.',
    getQuote: 'Obtener Cotización',
    getQuoteSub: 'Estimar costo para compartir y comparar',
    getQuoteDesc: 'Calcule los costos de envío al instante para cualquier destino en todo el mundo.',
    finishBusiness: 'Finish Logistics para Empresas',
    finishBusinessSub: 'Soluciones de envío corporativas',
    finishBusinessDesc: 'Soluciones flexibles de carga exprés y fletes para empresas de todos los tamaños.',
    whyFinish: 'Por qué elegir Finish Logistics',
    leaderLogistics: 'El Líder Global en Logística',
    globalLeaderDesc: 'Con presencia en más de 220 países y territorios, Finish Logistics es la red de envío internacional más confiable, entregando envíos urgentes con una velocidad, confiabilidad y experiencia inigualables.',
    countriesServed: 'Países y Territorios',
    parcelsYear: 'Paquetes por Año',
    employeesWordwide: 'Empleados en todo el mundo',
    yearsExperience: 'Años de Experiencia',
    airFreight: 'Carga Aérea Exprés',
    airFreightDesc: 'Servicios aéreos exprés prioritarios para carga urgente. Entrega puerta a puerta en 1-3 días hábiles.',
    oceanFreight: 'Carga Marítima',
    oceanFreightDesc: 'Servicios de contenedor completo (FCL) y carga consolidada (LCL) en todo el mundo.',
    roadLogistics: 'Logística Terrestre',
    roadLogisticsDesc: 'Extensas redes de carreteras para soluciones flexibles de carga parcial y completa.',
    trackingResults: 'Seguimiento de Finish Logistics',
    shipmentNotFound: 'Envío No Encontrado',
    shipmentNotFoundDesc: 'No pudimos encontrar el número de seguimiento:',
    verifyAndTry: 'Verifique el número e intente nuevamente, o comuníquese con su remitente para confirmar el ID.',
    backHome: 'Volver al Inicio',
    currentLocation: 'Ubicación actual',
    estimatedDelivery: 'Fecha de Entrega',
    deliveredOn: 'Entregado',
    routeSummary: 'Resumen de Ruta',
    trackingHistory: 'Historial de Seguimiento',
    shipper: 'Remitente',
    recipient: 'Destinatario',
    package: 'Paquete',
    description: 'Descripción',
    weight: 'Peso',
    dimensions: 'Dimensiones',
    declaredValue: 'Valor Declarado',
    fragile: 'Frágil',
    shipperRef: 'Ref. de Remitente',
    created: 'Creado',
    lastUpdated: 'Última actualización',
    yesFragile: 'Sí - Manejar con Cuidado',
    noFragile: 'No',
    contactSupport: 'Para consultas, envíe un correo electrónico a Soporte de Finish Logistics:',
    refresh: 'Actualizar',
    loading: 'Cargando información de seguimiento...',
  },
  fr: {
    heroTitle: 'Le Réseau de Livraison Express le Plus Fiable au Monde',
    heroSubtitle: 'Suivez vos envois avec une précision absolue dans plus de 220 pays. De Tokyo à Londres, de Sydney à Séoul, nous livrons à temps, à chaque fois.',
    trackLabel: 'Saisissez votre numéro de suivi',
    trackBtn: 'Suivre',
    trackPlaceholder: 'Numéro de suivi',
    invalidFormat: 'Format de numéro de suivi invalide',
    enterTrackingNumber: 'Veuillez saisir un numéro de suivi pour continuer.',
    shipNow: 'Expédier Maintenant',
    shipNowSub: 'Trouver le bon service',
    shipNowDesc: 'Planifiez un enlèvement ou déposez votre colis dans le point de service Finish Logistics le plus proche.',
    getQuote: 'Obtenir un Devis',
    getQuoteSub: 'Estimer le coût pour partager et comparer',
    getQuoteDesc: 'Calculez instantanément les frais d\'expédition pour toutes les destinations dans le monde entier.',
    finishBusiness: 'Finish Logistics pour les Entreprises',
    finishBusinessSub: 'Solutions d\'expédition d\'entreprise',
    finishBusinessDesc: 'Solutions express et de fret flexibles pour les entreprises de toutes tailles.',
    whyFinish: 'Pourquoi Choisir Finish Logistics',
    leaderLogistics: 'Le Leader Mondial de la Logistique',
    globalLeaderDesc: 'Présent dans plus de 220 pays et territoires, Finish Logistics est le réseau de transport international le plus fiable, livrant des envois urgents avec une rapidité, une fiabilité et une expertise inégalées.',
    countriesServed: 'Pays & Territoires',
    parcelsYear: 'Colis par An',
    employeesWordwide: 'Collaborateurs dans le Monde',
    yearsExperience: 'Années d\'Expérience',
    airFreight: 'Fret Aérien Express',
    airFreightDesc: 'Services aériens express prioritaires pour les cargaisons urgentes. Livraison porte-à-porte sous 1 à 3 jours ouvrables.',
    oceanFreight: 'Fret Maritime',
    oceanFreightDesc: 'Services de conteneurs complets (FCL) et d\'envois groupés (LCL) dans le monde entier.',
    roadLogistics: 'Logistique Routière',
    roadLogisticsDesc: 'Réseaux routiers étendus pour des solutions flexibles de chargement partiel et complet.',
    trackingResults: 'Suivi Finish Logistics',
    shipmentNotFound: 'Envoi Non Trouvé',
    shipmentNotFoundDesc: 'Nous n\'avons pas trouvé le numéro de suivi :',
    verifyAndTry: 'Veuillez vérifier le numéro et réessayer, ou contactez votre expéditeur pour confirmer l\'identifiant.',
    backHome: 'Retour à l\'Accueil',
    currentLocation: 'Localisation actuelle',
    estimatedDelivery: 'Livraison Estimée',
    deliveredOn: 'Livré',
    routeSummary: 'Résumé de l\'itinéraire',
    trackingHistory: 'Historique de Suivi',
    shipper: 'Expéditeur',
    recipient: 'Destinataire',
    package: 'Colis',
    description: 'Description',
    weight: 'Poids',
    dimensions: 'Dimensions',
    declaredValue: 'Valeur Déclarée',
    fragile: 'Fragile',
    shipperRef: 'Réf. Expéditeur',
    created: 'Créé',
    lastUpdated: 'Dernière Mise à Jour',
    yesFragile: 'Oui - Manipuler avec Soin',
    noFragile: 'Non',
    contactSupport: 'Pour toute question, envoyez un e-mail au support Finish Logistics : ',
    refresh: 'Actualiser',
    loading: 'Chargement des données de suivi...',
  },
  ko: {
    heroTitle: '세계에서 가장 신뢰받는 특송 배송 네트워크',
    heroSubtitle: '전 세계 220여 개국에서 핀포인트 정확도로 배송물을 추적하세요. 도쿄에서 런던, 시드니에서 서울까지, 언제나 정시에 안전하게 배송합니다.',
    trackLabel: '송장 번호를 입력하십시오',
    trackBtn: '조회',
    trackPlaceholder: '송장 번호',
    invalidFormat: '올바르지 않은 송장 번호 형식',
    enterTrackingNumber: '계속하려면 송장 번호를 입력하십시오.',
    shipNow: '지금 발송',
    shipNowSub: '적합한 서비스 찾기',
    shipNowDesc: '가까운 Finish Logistics 서비스 포인트에서 픽업을 예약하거나 물품을 접수하십시오.',
    getQuote: '요금 견적',
    getQuoteSub: '공유 및 비교를 위한 요금 추정',
    getQuoteDesc: '전 세계 모든 목적지에 대한 배송 요금을 즉시 계산해 드립니다.',
    finishBusiness: 'Finish Logistics 기업 고객 서비스',
    finishBusinessSub: '기업 맞춤형 발송 솔루션',
    finishBusinessDesc: '모든 규모의 기업을 위한 유연한 항공 특송 및 화물 솔루션을 제공합니다.',
    whyFinish: 'Finish Logistics를 선택해야 하는 이유',
    leaderLogistics: '글로벌 물류 업계의 리더',
    globalLeaderDesc: '전 세계 220여 개 국가와 영토에 진출해 있는 Finish Logistics는 세계에서 가장 신뢰받는 물류 네트워크로서, 타의 추종을 불허하는 속도, 신뢰성 및 전문성으로 시간 결정을 요하는 긴급 화물을 배송합니다.',
    countriesServed: '진출 국가 및 영토',
    parcelsYear: '연간 배송 물량',
    employeesWordwide: '전 세계 직원 수',
    yearsExperience: '오랜 역사와 경험',
    airFreight: '항공 특송 서비스',
    airFreightDesc: '긴급 화물을 위한 최우선 항공 특송 서비스로, 1~3 영업일 이내에 도어 투 도어 배송을 완료합니다.',
    oceanFreight: '해상 운송 서비스',
    oceanFreightDesc: '전 세계 주요 무역로를 아우르는 FCL(독점 컨테이너) 및 LCL(콘솔 화물) 운송 솔루션.',
    roadLogistics: '육상 운송 서비스',
    roadLogisticsDesc: '유연한 부분 화물 및 전용 화물 수송을 위한 광범위한 도로 운송 인프라.',
    trackingResults: 'Finish Logistics 화물 추적',
    shipmentNotFound: '배송 정보를 찾을 수 없음',
    shipmentNotFoundDesc: '해당 송장 번호를 찾을 수 없습니다:',
    verifyAndTry: '송장 번호를 다시 확인해 주시거나, 발송인에게 송장 번호가 올바른지 문의하여 주시기 바랍니다.',
    backHome: '홈페이지로 돌아가기',
    currentLocation: '현재 위치',
    estimatedDelivery: '예정 배송 시간',
    deliveredOn: '배송 완료',
    routeSummary: '이동 경로 요약',
    trackingHistory: '추적 이력 정보',
    shipper: '발송인',
    recipient: '수취인',
    package: '물품 세부정보',
    description: '품명',
    weight: '무게',
    dimensions: '크기',
    declaredValue: '세관 신고 가액',
    fragile: '파손주의',
    shipperRef: '송장 번호',
    created: '접수 일자',
    lastUpdated: '최종 업데이트',
    yesFragile: '예 - 취급 시 주의 요망',
    noFragile: '아니오',
    contactSupport: '문의 사항이 있으시면 Finish Logistics 지원팀으로 이메일을 보내주십시오:',
    refresh: '새로고침',
    loading: '배송 정보를 불러오는 중입니다...',
  },
}

export function getVisitorCountry(headersList: { get: (name: string) => string | null }): { code: string; name: string } {
  const code = (headersList.get('x-vercel-ip-country') || 'US').toUpperCase()
  
  try {
    const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })
    const name = regionNames.of(code) || 'Global'
    return { code, name }
  } catch (err) {
    return { code, name: 'Global' }
  }
}
