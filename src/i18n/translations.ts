import type { AppLanguage } from '../types.ts';

export interface Translations {
  appName: string;
  tagline: string;
  splashLoading: string;
  splashSkip: string;

  // Navigation (single-line labels)
  navChat: string;
  navHistory: string;
  navVip: string;
  navAdmin: string;
  navSettings: string;
  navProfile: string;

  // Login Screen
  loginTitle: string;
  loginSubtitle: string;
  loginFeature1: string;
  loginFeature2: string;
  loginFeature3: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  passwordTooShort: string;
  passwordIncorrect: string;
  showPassword: string;
  hidePassword: string;
  googleAuthButton: string;
  orDivider: string;
  googleSignInFailed: string;
  signInWithGoogle: string;
  loginPrivacyNote: string;
  loginInvalidEmail: string;
  accountBlockedTitle: string;
  accountBlockedMessage: string;

  // Main Chat Screen
  newChat: string;
  subjectAll: string;
  subjectMath: string;
  subjectLanguage: string;
  subjectScience: string;
  emptyChatTitle: string;
  emptyChatSubtitle: string;
  trySamplePhoto: string;
  sampleMathPrompt: string;
  sampleLangPrompt: string;
  sampleSciencePrompt: string;
  inputPlaceholder: string;
  sendMessage: string;
  mascotUploadTooltip: string;
  mascotUploadLabel: string;
  solvingNow: string;
  copyAnswer: string;
  copied: string;
  remainingImages: string;
  unlimitedVip: string;
  dailyLimitBanner: string;
  upgradePrompt: string;
  attachPreviewTag: string;
  removeImage: string;

  // Image Selection Screen
  imageSelectTitle: string;
  imageSelectSubtitle: string;
  openGallery: string;
  openCamera: string;
  useSampleHomework: string;
  cameraCaptureBtn: string;
  cameraCancelBtn: string;
  cameraUnavailable: string;
  previewTitle: string;
  previewNoteLabel: string;
  previewNotePlaceholder: string;
  sendToAiTutor: string;
  chooseAnotherPhoto: string;
  backToChat: string;
  quotaExceededTitle: string;
  quotaExceededDesc: string;

  // Chat History Screen
  historyTitle: string;
  historySubtitle: string;
  searchHistoryPlaceholder: string;
  historyEmptyTitle: string;
  historyEmptyDesc: string;
  messagesCount: string;
  openConversation: string;
  deleteConversation: string;
  confirmDelete: string;
  cancelDelete: string;

  // Settings Screen
  settingsTitle: string;
  settingsSubtitle: string;
  languageSectionTitle: string;
  languageSectionDesc: string;
  themeSectionTitle: string;
  themeSectionDesc: string;
  themeLight: string;
  themeDark: string;
  androidPackageTitle: string;
  androidPackageDesc: string;
  viewBuildGuide: string;
  hideBuildGuide: string;

  // VIP Account Screen
  vipTitle: string;
  vipSubtitle: string;
  currentPlanLabel: string;
  planRegular: string;
  planVip: string;
  regularFeaturesTitle: string;
  regularFeature1: string;
  regularFeature2: string;
  regularFeature3: string;
  vipFeaturesTitle: string;
  vipFeature1: string;
  vipFeature2: string;
  vipFeature3: string;
  vipAccountHint: string;
  verifyVipButton: string;
  testSecurityButton: string;
  vipVerifiedMsg: string;
  vipDeniedMsg: string;
  switchToVipAccount: string;

  // Profile Screen
  profileTitle: string;
  profileSubtitle: string;
  accountStatusLabel: string;
  dailyUsageLabel: string;
  resetsAtLabel: string;
  totalChatsLabel: string;
  solvedPhotosNote: string;
  signOutButton: string;

  // Admin Panel Screen
  adminTitle: string;
  adminSubtitle: string;
  adminTotalUsers: string;
  adminVipUsers: string;
  adminRegularUsers: string;
  adminSearchPlaceholder: string;
  adminFilterAll: string;
  adminFilterVip: string;
  adminFilterRegular: string;
  adminGrantVip: string;
  adminRevokeVip: string;
  adminBadge: string;
  adminJoinedLabel: string;
  adminTodayPhotosLabel: string;
  adminChatsLabel: string;
  adminNoUsers: string;
  adminRefresh: string;
  adminDownloadZip: string;
  adminDownloadingZip: string;
  adminTabUsers: string;
  adminTabAlerts: string;
  adminPendingAlerts: string;
  adminBlockUser: string;
  adminUnblockUser: string;
  adminBlockedBadge: string;
  adminDismissAlert: string;
  adminNoAlerts: string;
  adminAlertReasonInjection: string;
  adminAlertReasonSabotage: string;
  adminAlertReasonProfanity: string;
  adminAlertReasonHarmful: string;
  adminAlertReasonAi: string;
  adminAlertStatusPending: string;
  adminAlertStatusBlocked: string;
  adminAlertStatusDismissed: string;

  // PWA Install
  installAppBtn: string;
  installAppTitle: string;
  installAppDesc: string;
  installIosSteps: string;
  installAndroidSteps: string;
  closeLabel: string;
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  uz: {
    appName: 'VazifaAI',
    tagline: 'Matematika, tillar va uy vazifalarini rasm orqali bosqichma-bosqich yechuvchi aqlli yordamchi',
    splashLoading: 'Sessiya tekshirilmoqda...',
    splashSkip: 'Davom etish',

    navChat: 'Suhbat',
    navHistory: 'Tarix',
    navVip: 'VIP',
    navAdmin: 'Admin Panel',
    navSettings: 'Sozlamalar',
    navProfile: 'Profil',

    loginTitle: 'Google hisobingiz bilan kiring',
    loginSubtitle: 'Barcha suhbatlaringiz, rasmli vazifalaringiz va kunlik limitlaringiz saqlanib qoladi.',
    loginFeature1: 'Rasmga oling yoki galereyadan yuklang — AI darhol tahlil qiladi',
    loginFeature2: 'Matematika, fizika va tillar bo‘yicha bosqichma-bosqich tushuntirish',
    loginFeature3: 'Qayta ochganda ham hisobingiz va tarixingiz saqlanadi',
    emailLabel: 'Google elektron pochta',
    emailPlaceholder: 'ismingiz@gmail.com',
    passwordLabel: 'Parol',
    passwordPlaceholder: 'Kamida 6 ta belgi',
    passwordTooShort: 'Parol kamida 6 ta belgidan iborat bo‘lishi kerak.',
    passwordIncorrect: 'Parol noto‘g‘ri. Iltimos, qayta urinib ko‘ring.',
    showPassword: 'Parolni ko‘rsatish',
    hidePassword: 'Parolni yashirish',
    googleAuthButton: 'Google orqali kirish',
    orDivider: 'yoki',
    googleSignInFailed: 'Google orqali kirish amalga oshmadi. Qayta urinib ko‘ring.',
    signInWithGoogle: 'Kirish',
    loginPrivacyNote: 'Sizning suhbatlaringiz xavfsiz saqlanadi va API kalitlari hech qachon ilovada oshkor etilmaydi.',
    loginInvalidEmail: 'Iltimos, to‘g‘ri Google elektron pochta manzilini kiriting.',
    accountBlockedTitle: 'Hisobingiz bloklangan',
    accountBlockedMessage: 'Sizning hisobingiz administrator tomonidan bloklangan. Ilovaga kira olmaysiz.',

    newChat: 'Yangi suhbat',
    subjectAll: 'Barchasi',
    subjectMath: 'Matematika',
    subjectLanguage: 'Tillar',
    subjectScience: 'Tabiiy fanlar',
    emptyChatTitle: 'Uy vazifangizni birgalikda yechamiz',
    emptyChatSubtitle: 'Savol yozing yoki rasm yuklash tugmasini bosib daftar rasmini yuboring. Har bir qadamni tushunarli qilib ko‘rsataman.',
    trySamplePhoto: 'Namuna rasm bilan sinash',
    sampleMathPrompt: '2x + 5 = 17 va x² - 5x + 6 = 0 tenglamalarni bosqichma-bosqich yechib bering',
    sampleLangPrompt: 'Ingliz tilida Present Perfect va Past Simple farqini misollar bilan tushuntiring',
    sampleSciencePrompt: 'Nyutonning ikkinchi qonuni F = m·a bo‘yicha 3 ta masala yechimini ko‘rsating',
    inputPlaceholder: 'Bugun qaysi vazifani yechamiz?',
    sendMessage: 'Yuborish',
    mascotUploadTooltip: 'Rasm yuklash',
    mascotUploadLabel: 'Rasm',
    solvingNow: 'Yechim tayyorlanmoqda...',
    copyAnswer: 'Nusxalash',
    copied: 'Nusxalandi',
    remainingImages: 'Bugungi rasm limiti',
    unlimitedVip: 'Cheksiz · VIP',
    dailyLimitBanner: 'Kunlik 4 ta rasm limiti tugadi. Davom etish uchun VIP bo‘limini ko‘ring yoki ertaga qayting.',
    upgradePrompt: 'VIP haqida',
    attachPreviewTag: 'Ilova qilingan rasm',
    removeImage: 'O‘chirish',

    imageSelectTitle: 'Vazifa rasmini tanlang',
    imageSelectSubtitle: 'Galereyadan tanlang, kamera bilan rasmga oling yoki tayyor namunani sinab ko‘ring.',
    openGallery: 'Galereyadan tanlash',
    openCamera: 'Kamera orqali olish',
    useSampleHomework: 'Namuna matematika rasmi',
    cameraCaptureBtn: 'Rasmga olish',
    cameraCancelBtn: 'Bekor qilish',
    cameraUnavailable: 'To‘g‘ridan-to‘g‘ri kamera ochilmadi — qurilma kamerasi yoki fayl tanlash oynasi ishga tushiriladi.',
    previewTitle: 'Yuborishdan oldin ko‘rib chiqing',
    previewNoteLabel: 'Qo‘shimcha izoh (ixtiyoriy)',
    previewNotePlaceholder: 'Masalan: 2-misolni batafsil yechib bering...',
    sendToAiTutor: 'AI yordamchiga yuborish',
    chooseAnotherPhoto: 'Boshqa rasm tanlash',
    backToChat: 'Suhbatga qaytish',
    quotaExceededTitle: 'Kunlik rasm limiti tugadi',
    quotaExceededDesc: 'Oddiy hisoblar kuniga 4 ta rasm yuborishi mumkin. Matnli savollar berishda davom etishingiz yoki VIP hisob bilan cheksiz foydalanishingiz mumkin.',

    historyTitle: 'Suhbatlar tarixi',
    historySubtitle: 'Oldingi uy vazifalari va saqlangan yechimlar',
    searchHistoryPlaceholder: 'Suhbatlarni qidirish...',
    historyEmptyTitle: 'Hali saqlangan suhbatlar yo‘q',
    historyEmptyDesc: 'Birinchi savolingizni bering yoki vazifa rasmini yuklang — barchasi shu yerda saqlanadi.',
    messagesCount: 'ta xabar',
    openConversation: 'Ochish',
    deleteConversation: 'O‘chirish',
    confirmDelete: 'Tasdiqlash',
    cancelDelete: 'Yo‘q',

    settingsTitle: 'Sozlamalar',
    settingsSubtitle: 'Til, ko‘rinish va ilova tuzilmasini boshqaring',
    languageSectionTitle: 'Ilova va AI tili',
    languageSectionDesc: 'Interfeys hamda AI yordamchining tushuntirish tili',
    themeSectionTitle: 'Mavzu ko‘rinishi',
    themeSectionDesc: 'Kunduzgi yorug‘ yoki tungi qulay rejimni tanlang',
    themeLight: 'Yorug‘ mavzu',
    themeDark: 'Tungi mavzu',
    androidPackageTitle: 'Flutter Android loyiha kodi va APK qo‘llanmasi',
    androidPackageDesc: 'To‘liq Flutter manba kodi, Firebase Cloud Functions va Android APK yig‘ish ko‘rsatmalari loyiha papkasida tayyorlangan.',
    viewBuildGuide: 'Qo‘llanmani ko‘rish',
    hideBuildGuide: 'Yopish',

    vipTitle: 'VIP Hisob',
    vipSubtitle: 'Cheksiz rasmli vazifalar va server tomonidan himoyalangan tekshiruv',
    currentPlanLabel: 'Joriy tarif',
    planRegular: 'Oddiy hisob',
    planVip: 'VIP hisob',
    regularFeaturesTitle: 'Oddiy tarif imkoniyatlari',
    regularFeature1: 'Kuniga 4 tagacha rasm yuklash (har kuni serverda yangilanadi)',
    regularFeature2: 'Cheksiz matnli davomiy savollar',
    regularFeature3: 'To‘liq suhbat tarixi va 3 ta til',
    vipFeaturesTitle: 'VIP tarif imkoniyatlari',
    vipFeature1: 'Kunlik cheksiz rasm yuklash va tahlil',
    vipFeature2: 'Backend server orqali qat’iy VIP tekshiruvi',
    vipFeature3: 'Oddiy foydalanuvchilar VIP holatini o‘zgartira olmaydi',
    vipAccountHint: 'VIP maqomi faqat server tomonidan tasdiqlangan hisoblar uchun avtomatik faollashtiriladi.',
    verifyVipButton: 'Serverda VIP holatini tekshirish',
    testSecurityButton: 'Ruxsatsiz VIP o‘zgartirishni sinash',
    vipVerifiedMsg: 'VIP maqomi backend serverda muvaffaqiyatli tasdiqlandi: cheksiz rasm limiti faol.',
    vipDeniedMsg: 'Server xavfsizlik tekshiruvi: oddiy hisoblar VIP maqomini mustaqil yoqa olmaydi (403 Rad etildi).',
    switchToVipAccount: 'VIP hisob',

    profileTitle: 'Profil',
    profileSubtitle: 'Hisob ma’lumotlari va kunlik statistika',
    accountStatusLabel: 'Hisob darajasi',
    dailyUsageLabel: 'Bugungi rasm yuklashlar',
    resetsAtLabel: 'Limit yangilanish vaqti (UTC)',
    totalChatsLabel: 'Saqlangan suhbatlar',
    solvedPhotosNote: 'Matnli davomiy savollar kunlik rasm limitini kamaytirmaydi.',
    signOutButton: 'Hisobdan chiqish',

    adminTitle: 'Admin Panel',
    adminSubtitle: 'Ro‘yxatdan o‘tgan foydalanuvchilarni ko‘rish va VIP maqomini boshqarish',
    adminTotalUsers: 'Jami foydalanuvchilar',
    adminVipUsers: 'VIP hisoblar',
    adminRegularUsers: 'Oddiy hisoblar',
    adminSearchPlaceholder: 'Ism yoki email bo‘yicha qidirish...',
    adminFilterAll: 'Barchasi',
    adminFilterVip: 'VIP',
    adminFilterRegular: 'Oddiy',
    adminGrantVip: 'VIP berish',
    adminRevokeVip: 'VIP olish',
    adminBadge: 'Admin',
    adminJoinedLabel: 'Qo‘shilgan',
    adminTodayPhotosLabel: 'Bugun',
    adminChatsLabel: 'Suhbatlar',
    adminNoUsers: 'Mos foydalanuvchi topilmadi',
    adminRefresh: 'Yangilash',
    adminDownloadZip: 'ZIP yuklab olish (APK)',
    adminDownloadingZip: 'ZIP tayyorlanmoqda...',
    adminTabUsers: 'Foydalanuvchilar',
    adminTabAlerts: 'Ogohlantirishlar',
    adminPendingAlerts: 'Yangi ogohlantirishlar',
    adminBlockUser: 'Bloklash',
    adminUnblockUser: 'Blokdan chiqarish',
    adminBlockedBadge: 'Bloklangan',
    adminDismissAlert: 'Yopish',
    adminNoAlerts: 'Hozircha buzg‘unchilik yoki yomon xabarlar yo‘q',
    adminAlertReasonInjection: 'Tizimga hujum / Prompt injection',
    adminAlertReasonSabotage: 'Buzg‘unchilik urinishi',
    adminAlertReasonProfanity: 'Yomon so‘zlar / Haqorat',
    adminAlertReasonHarmful: 'Xavfli so‘rov',
    adminAlertReasonAi: 'AI tomonidan rad etilgan',
    adminAlertStatusPending: 'Kutilmoqda',
    adminAlertStatusBlocked: 'Bloklandi',
    adminAlertStatusDismissed: 'Yopilgan',

    installAppBtn: 'Ilovani o‘rnatish',
    installAppTitle: 'Telefonga ilova sifatida o‘rnatish',
    installAppDesc: 'Ilovani qurilmangiz ekraniga o‘rnating — shunda bitta bosish bilan darhol alohida ilova kabi ochiladi.',
    installIosSteps: '1. Safari pastki panelidagi Ulashish (Share) tugmasini bosing.\n2. "Asosiy ekranga qo‘shish" (Add to Home Screen) bandini tanlang.',
    installAndroidSteps: 'Brauzer menyusidan (⋮) "Ilovani o‘rnatish" yoki "Asosiy ekranga qo‘shish" tugmasini bosing. Shundan so‘ng ilova bir bosishda ochiladi.',
    closeLabel: 'Yopish',
  },
  ru: {
    appName: 'VazifaAI',
    tagline: 'Умный помощник по домашним заданиям с разбором фото по шагам',
    splashLoading: 'Проверка сессии...',
    splashSkip: 'Продолжить',

    navChat: 'Чат',
    navHistory: 'История',
    navVip: 'VIP',
    navAdmin: 'Админ',
    navSettings: 'Настройки',
    navProfile: 'Профиль',

    loginTitle: 'Войдите через Google',
    loginSubtitle: 'Все ваши диалоги, фото заданий и дневные лимиты сохраняются автоматически.',
    loginFeature1: 'Сделайте фото или выберите из галереи — ИИ сразу распознает задачу',
    loginFeature2: 'Пошаговые объяснения по математике, языкам и естественным наукам',
    loginFeature3: 'Сессия сохраняется даже после закрытия и повторного открытия',
    emailLabel: 'Электронная почта Google',
    emailPlaceholder: 'imya@gmail.com',
    passwordLabel: 'Пароль',
    passwordPlaceholder: 'Минимум 6 символов',
    passwordTooShort: 'Пароль должен содержать минимум 6 символов.',
    passwordIncorrect: 'Неверный пароль. Попробуйте ещё раз.',
    showPassword: 'Показать пароль',
    hidePassword: 'Скрыть пароль',
    googleAuthButton: 'Войти через Google',
    orDivider: 'или',
    googleSignInFailed: 'Не удалось войти через Google. Попробуйте ещё раз.',
    signInWithGoogle: 'Войти',
    loginPrivacyNote: 'Ваши диалоги надёжно защищены, а ключи API никогда не передаются на клиент.',
    loginInvalidEmail: 'Пожалуйста, введите корректный адрес Google почты.',
    accountBlockedTitle: 'Аккаунт заблокирован',
    accountBlockedMessage: 'Ваш аккаунт заблокирован администратором. Вход в приложение недоступен.',

    newChat: 'Новый чат',
    subjectAll: 'Все предметы',
    subjectMath: 'Математика',
    subjectLanguage: 'Языки',
    subjectScience: 'Науки',
    emptyChatTitle: 'Решим домашнее задание вместе',
    emptyChatSubtitle: 'Напишите вопрос или нажмите на кнопку фото, чтобы загрузить снимок тетради. Объясню каждый шаг.',
    trySamplePhoto: 'Пробовать с примером фото',
    sampleMathPrompt: 'Решите уравнения 2x + 5 = 17 и x² - 5x + 6 = 0 по шагам',
    sampleLangPrompt: 'Объясните разницу между Present Perfect и Past Simple с примерами',
    sampleSciencePrompt: 'Покажите решение 3 задач по второму закону Ньютона F = m·a',
    inputPlaceholder: 'Напишите задачу или уточняющий вопрос...',
    sendMessage: 'Отправить',
    mascotUploadTooltip: 'Загрузить фото',
    mascotUploadLabel: 'Фото',
    solvingNow: 'Готовлю пошаговое решение...',
    copyAnswer: 'Копировать',
    copied: 'Скопировано',
    remainingImages: 'Лимит фото сегодня',
    unlimitedVip: 'Безлимит · VIP',
    dailyLimitBanner: 'Дневной лимит (4 фото) исчерпан. Откройте VIP-раздел или возвращайтесь завтра.',
    upgradePrompt: 'О VIP',
    attachPreviewTag: 'Прикреплённое фото',
    removeImage: 'Удалить',

    imageSelectTitle: 'Выберите фото задания',
    imageSelectSubtitle: 'Выберите изображение из галереи, снимите на камеру или используйте пример.',
    openGallery: 'Выбрать из галереи',
    openCamera: 'Снять на камеру',
    useSampleHomework: 'Пример фото по математике',
    cameraCaptureBtn: 'Сделать снимок',
    cameraCancelBtn: 'Отмена',
    cameraUnavailable: 'Прямой поток камеры недоступен — открываем системный выбор камеры или файла.',
    previewTitle: 'Предпросмотр перед отправкой',
    previewNoteLabel: 'Комментарий к заданию (необязательно)',
    previewNotePlaceholder: 'Например: объясните подробно 2-ю задачу...',
    sendToAiTutor: 'Отправить ИИ-репетитору',
    chooseAnotherPhoto: 'Выбрать другое фото',
    backToChat: 'Назад в чат',
    quotaExceededTitle: 'Дневной лимит фото исчерпан',
    quotaExceededDesc: 'Обычные аккаунты могут отправлять до 4 фото в день. Вы можете продолжать задавать текстовые вопросы или использовать VIP-аккаунт.',

    historyTitle: 'История чатов',
    historySubtitle: 'Сохранённые задания и подробные разборы',
    searchHistoryPlaceholder: 'Поиск по диалогам...',
    historyEmptyTitle: 'Сохранённых диалогов пока нет',
    historyEmptyDesc: 'Задайте первый вопрос или отправьте фото тетради — всё появится здесь.',
    messagesCount: 'сообщ.',
    openConversation: 'Открыть',
    deleteConversation: 'Удалить',
    confirmDelete: 'Подтвердить',
    cancelDelete: 'Отмена',

    settingsTitle: 'Настройки',
    settingsSubtitle: 'Язык интерфейса, тема оформления и Android-сборка',
    languageSectionTitle: 'Язык приложения и ИИ',
    languageSectionDesc: 'Язык интерфейса и ответов репетитора',
    themeSectionTitle: 'Тема оформления',
    themeSectionDesc: 'Переключение между светлой и тёмной темой',
    themeLight: 'Светлая тема',
    themeDark: 'Тёмная тема',
    androidPackageTitle: 'Исходный код Flutter Android и инструкция APK',
    androidPackageDesc: 'Полный проект Flutter, Cloud Functions и инструкция по сборке Debug/Release APK находятся в папке проекта.',
    viewBuildGuide: 'Показать инструкцию',
    hideBuildGuide: 'Скрыть',

    vipTitle: 'VIP-аккаунт',
    vipSubtitle: 'Безлимитные разборы по фото и серверная проверка статуса',
    currentPlanLabel: 'Текущий план',
    planRegular: 'Обычный аккаунт',
    planVip: 'VIP-аккаунт',
    regularFeaturesTitle: 'Обычный план',
    regularFeature1: 'До 4 фото в день (ежедневный сброс на сервере)',
    regularFeature2: 'Безлимитные текстовые уточняющие вопросы',
    regularFeature3: 'Полная история чатов и 3 языка',
    vipFeaturesTitle: 'VIP-план',
    vipFeature1: 'Безлимитная отправка фото домашних заданий',
    vipFeature2: 'Строгая проверка VIP-статуса на сервере',
    vipFeature3: 'Обычные пользователи не могут изменить свой статус',
    vipAccountHint: 'VIP-статус проверяется и активируется исключительно сервером для подтверждённых аккаунтов.',
    verifyVipButton: 'Проверить VIP-статус на сервере',
    testSecurityButton: 'Проверить защиту от само-повышения',
    vipVerifiedMsg: 'VIP-статус подтверждён сервером: активен безлимит на загрузку фото.',
    vipDeniedMsg: 'Защита сервера: обычные аккаунты не могут активировать VIP самостоятельно (403 Доступ запрещён).',
    switchToVipAccount: 'VIP-аккаунт',

    profileTitle: 'Профиль',
    profileSubtitle: 'Данные аккаунта и дневная статистика',
    accountStatusLabel: 'Статус аккаунта',
    dailyUsageLabel: 'Использовано фото сегодня',
    resetsAtLabel: 'Время сброса лимита (UTC)',
    totalChatsLabel: 'Сохранённых диалогов',
    solvedPhotosNote: 'Текстовые уточнения не расходуют дневной лимит изображений.',
    signOutButton: 'Выйти из аккаунта',

    adminTitle: 'Админ-панель',
    adminSubtitle: 'Просмотр зарегистрированных пользователей и управление VIP-доступом',
    adminTotalUsers: 'Всего пользователей',
    adminVipUsers: 'VIP-аккаунты',
    adminRegularUsers: 'Обычные аккаунты',
    adminSearchPlaceholder: 'Поиск по имени или email...',
    adminFilterAll: 'Все',
    adminFilterVip: 'VIP',
    adminFilterRegular: 'Обычные',
    adminGrantVip: 'Выдать VIP',
    adminRevokeVip: 'Снять VIP',
    adminBadge: 'Админ',
    adminJoinedLabel: 'Регистрация',
    adminTodayPhotosLabel: 'Сегодня',
    adminChatsLabel: 'Чаты',
    adminNoUsers: 'Пользователи не найдены',
    adminRefresh: 'Обновить',
    adminDownloadZip: 'Скачать ZIP (APK)',
    adminDownloadingZip: 'Подготовка ZIP...',
    adminTabUsers: 'Пользователи',
    adminTabAlerts: 'Нарушения',
    adminPendingAlerts: 'Новые нарушения',
    adminBlockUser: 'Заблокировать',
    adminUnblockUser: 'Разблокировать',
    adminBlockedBadge: 'Заблокирован',
    adminDismissAlert: 'Скрыть',
    adminNoAlerts: 'Попыток злоупотребления или плохих сообщений нет',
    adminAlertReasonInjection: 'Атака на ИИ / Prompt injection',
    adminAlertReasonSabotage: 'Попытка взлома',
    adminAlertReasonProfanity: 'Нецензурная лексика',
    adminAlertReasonHarmful: 'Опасный запрос',
    adminAlertReasonAi: 'Отклонено ИИ',
    adminAlertStatusPending: 'Новое',
    adminAlertStatusBlocked: 'Заблокирован',
    adminAlertStatusDismissed: 'Закрыто',

    installAppBtn: 'Установить приложение',
    installAppTitle: 'Установка на главный экран',
    installAppDesc: 'Установите приложение на телефон или компьютер — оно будет запускаться одним нажатием без адресной строки браузера.',
    installIosSteps: '1. Нажмите кнопку «Поделиться» в нижней панели Safari.\n2. Выберите «На экран «Домой»».',
    installAndroidSteps: 'Откройте меню браузера (⋮) и выберите «Установить приложение» или «Добавить на главный экран».',
    closeLabel: 'Закрыть',
  },
  en: {
    appName: 'VazifaAI',
    tagline: 'Smart homework assistant with photo recognition and step-by-step tutoring',
    splashLoading: 'Checking session...',
    splashSkip: 'Continue',

    navChat: 'Chat',
    navHistory: 'History',
    navVip: 'VIP',
    navAdmin: 'Admin Panel',
    navSettings: 'Settings',
    navProfile: 'Profile',

    loginTitle: 'Sign in with Google',
    loginSubtitle: 'Your conversations, solved homework photos, and daily limits stay synced across sessions.',
    loginFeature1: 'Snap a photo or pick from gallery — AI reads handwriting & equations',
    loginFeature2: 'Step-by-step explanations for mathematics, languages, and science',
    loginFeature3: 'Persistent sign-in session across app restarts',
    emailLabel: 'Google Email Address',
    emailPlaceholder: 'name@gmail.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'At least 6 characters',
    passwordTooShort: 'Password must be at least 6 characters long.',
    passwordIncorrect: 'Incorrect password. Please try again.',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    googleAuthButton: 'Sign in with Google',
    orDivider: 'or',
    googleSignInFailed: 'Google Sign-In could not be completed. Please try again.',
    signInWithGoogle: 'Sign In',
    loginPrivacyNote: 'Your conversations are persisted securely and API keys are never exposed to the client.',
    loginInvalidEmail: 'Please enter a valid Google email address.',
    accountBlockedTitle: 'Account Blocked',
    accountBlockedMessage: 'Your account has been blocked by the administrator. You cannot access this application.',

    newChat: 'New Chat',
    subjectAll: 'All',
    subjectMath: 'Math',
    subjectLanguage: 'Languages',
    subjectScience: 'Science',
    emptyChatTitle: 'Let’s solve your homework together',
    emptyChatSubtitle: 'Type a question or attach a photo of your notebook. Every step is explained clearly.',
    trySamplePhoto: 'Try with Sample Photo',
    sampleMathPrompt: 'Solve 2x + 5 = 17 and x² - 5x + 6 = 0 step by step',
    sampleLangPrompt: 'Explain the difference between Present Perfect and Past Simple with examples',
    sampleSciencePrompt: 'Show step-by-step solutions for 3 problems using Newton’s second law F = m·a',
    inputPlaceholder: 'How can I help with your homework?',
    sendMessage: 'Send',
    mascotUploadTooltip: 'Attach Homework Photo',
    mascotUploadLabel: 'Photo',
    solvingNow: 'Working through the steps...',
    copyAnswer: 'Copy',
    copied: 'Copied',
    remainingImages: 'Daily images left',
    unlimitedVip: 'Unlimited · VIP',
    dailyLimitBanner: 'Daily limit of 4 images reached. Visit VIP Account or return tomorrow.',
    upgradePrompt: 'View VIP',
    attachPreviewTag: 'Attached image',
    removeImage: 'Remove',

    imageSelectTitle: 'Select Homework Photo',
    imageSelectSubtitle: 'Pick a photo from your gallery, capture one with the camera, or try the sample sheet.',
    openGallery: 'Choose from Gallery',
    openCamera: 'Take Photo with Camera',
    useSampleHomework: 'Sample Math Notebook',
    cameraCaptureBtn: 'Capture Photo',
    cameraCancelBtn: 'Cancel',
    cameraUnavailable: 'Live camera preview unavailable — opening device camera or file picker.',
    previewTitle: 'Preview Before Sending',
    previewNoteLabel: 'Question or focus note (optional)',
    previewNotePlaceholder: 'Example: Please explain problem #2 in detail...',
    sendToAiTutor: 'Send to AI Tutor',
    chooseAnotherPhoto: 'Choose Another Photo',
    backToChat: 'Back to Chat',
    quotaExceededTitle: 'Daily Image Limit Reached',
    quotaExceededDesc: 'Regular accounts can submit up to 4 images per day. You can continue sending text follow-ups or sign in with the VIP account for unlimited images.',

    historyTitle: 'Chat History',
    historySubtitle: 'Saved homework sessions and step-by-step answers',
    searchHistoryPlaceholder: 'Search conversations...',
    historyEmptyTitle: 'No saved conversations yet',
    historyEmptyDesc: 'Ask a question or upload a homework photo — everything is saved here automatically.',
    messagesCount: 'messages',
    openConversation: 'Open',
    deleteConversation: 'Delete',
    confirmDelete: 'Confirm',
    cancelDelete: 'Cancel',

    settingsTitle: 'Settings',
    settingsSubtitle: 'Manage language, theme, and mobile export resources',
    languageSectionTitle: 'App & AI Tutor Language',
    languageSectionDesc: 'Controls both interface copy and AI step-by-step explanations',
    themeSectionTitle: 'Appearance Theme',
    themeSectionDesc: 'Switch smoothly between light and dark surfaces',
    themeLight: 'Light Theme',
    themeDark: 'Dark Theme',
    androidPackageTitle: 'Flutter Android Source & APK Build Guide',
    androidPackageDesc: 'Complete Flutter Dart source, Firebase Cloud Functions, Firestore Rules, and Android APK build commands are included in the repository.',
    viewBuildGuide: 'View Build Guide',
    hideBuildGuide: 'Hide Guide',

    vipTitle: 'VIP Account',
    vipSubtitle: 'Unlimited daily image submissions with server-side verification',
    currentPlanLabel: 'Current Plan',
    planRegular: 'Regular Account',
    planVip: 'VIP Account',
    regularFeaturesTitle: 'Regular Account',
    regularFeature1: 'Up to 4 image submissions per day (server-side reset)',
    regularFeature2: 'Unlimited text follow-up conversations',
    regularFeature3: 'Full chat history and 3 languages',
    vipFeaturesTitle: 'VIP Account',
    vipFeature1: 'Unlimited daily homework photo recognition',
    vipFeature2: 'Verified strictly by the backend server',
    vipFeature3: 'Regular users cannot alter their VIP status',
    vipAccountHint: 'VIP status is verified and managed exclusively by the backend server.',
    verifyVipButton: 'Verify VIP Status with Server',
    testSecurityButton: 'Test VIP Security Lock',
    vipVerifiedMsg: 'VIP status verified by backend: unlimited daily image submissions active.',
    vipDeniedMsg: 'Server security enforced: regular accounts cannot self-promote to VIP (403 Forbidden).',
    switchToVipAccount: 'VIP Account',

    profileTitle: 'Profile',
    profileSubtitle: 'Account details and daily quota overview',
    accountStatusLabel: 'Account Tier',
    dailyUsageLabel: 'Images used today',
    resetsAtLabel: 'Counter resets at (UTC)',
    totalChatsLabel: 'Saved conversations',
    solvedPhotosNote: 'Text-only follow-up questions do not count toward your daily image quota.',
    signOutButton: 'Sign Out',

    adminTitle: 'Admin Panel',
    adminSubtitle: 'View registered users and grant or revoke VIP access',
    adminTotalUsers: 'Total Registered Users',
    adminVipUsers: 'VIP Accounts',
    adminRegularUsers: 'Regular Accounts',
    adminSearchPlaceholder: 'Search by name or email...',
    adminFilterAll: 'All',
    adminFilterVip: 'VIP',
    adminFilterRegular: 'Regular',
    adminGrantVip: 'Grant VIP',
    adminRevokeVip: 'Revoke VIP',
    adminBadge: 'Admin',
    adminJoinedLabel: 'Joined',
    adminTodayPhotosLabel: 'Today',
    adminChatsLabel: 'Chats',
    adminNoUsers: 'No matching users found',
    adminRefresh: 'Refresh',
    adminDownloadZip: 'Download ZIP (APK)',
    adminDownloadingZip: 'Preparing ZIP...',
    adminTabUsers: 'Users',
    adminTabAlerts: 'Alerts',
    adminPendingAlerts: 'Pending Alerts',
    adminBlockUser: 'Block',
    adminUnblockUser: 'Unblock',
    adminBlockedBadge: 'Blocked',
    adminDismissAlert: 'Dismiss',
    adminNoAlerts: 'No abusive messages or sabotage attempts reported yet',
    adminAlertReasonInjection: 'Prompt Injection Attempt',
    adminAlertReasonSabotage: 'System Sabotage Attempt',
    adminAlertReasonProfanity: 'Profanity / Abuse',
    adminAlertReasonHarmful: 'Harmful Request',
    adminAlertReasonAi: 'Flagged by AI',
    adminAlertStatusPending: 'Pending',
    adminAlertStatusBlocked: 'Blocked',
    adminAlertStatusDismissed: 'Dismissed',

    installAppBtn: 'Install App',
    installAppTitle: 'Install on Your Device',
    installAppDesc: 'Add VazifaAI to your home screen so it launches like a native app with a single tap.',
    installIosSteps: '1. Tap the Share button in the Safari toolbar.\n2. Select "Add to Home Screen".',
    installAndroidSteps: 'Open your browser menu (⋮) and tap "Install app" or "Add to Home screen" for instant one-tap launch.',
    closeLabel: 'Close',
  },
};
