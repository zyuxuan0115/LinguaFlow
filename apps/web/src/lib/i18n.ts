import {
  resolveSupportedLanguage,
  type SupportedLanguageCode,
} from '@linguaflow/core';

export interface UiStrings {
  loading: string;
  cancel: string;
  confirm: string;
  save: string;
  saving: string;
  processing: string;
  close: string;
  dismiss: string;
  or: string;
  meSuffix: string;
  ownerRole: string;
  memberRole: string;
  unnamedGroup: string;
  dmLabel: string;

  // Auth screen
  authBadge: string;
  authTagline: string;
  featureContextTitle: string;
  featureContextDesc: string;
  featureByokTitle: string;
  featureByokDesc: string;
  featureGroupTitle: string;
  featureGroupDesc: string;
  currentMode: string;
  modeFirebase: string;
  modeDemo: string;
  switchTo: (target: string) => string;
  demoNotice: string;
  demoQuickAccounts: string;
  signInTab: string;
  signUpTab: string;
  displayNameLabel: string;
  displayNamePlaceholder: string;
  emailLabel: string;
  passwordLabel: string;
  passwordPlaceholderDemo: string;
  passwordPlaceholderMin: string;
  preferredLangSignUpLabel: string;
  createAccountBtn: string;
  signInBtn: string;
  googleSignInBtn: string;
  authFailed: string;
  googleFailed: string;
  demoFailed: string;

  // Sidebar & App
  newChatTooltip: string;
  collapseSidebar: string;
  expandSidebar: string;
  noRoomsYet: string;
  noMessagesPreview: string;
  configureKeyBtn: string;
  settingsTooltip: string;
  signOutTooltip: string;
  emptyStateTitle: string;
  emptyStateDesc: (langName: string) => string;
  emptyStateCta: string;

  // Chat view
  memberCount: (count: number) => string;
  receivingLang: (langName: string) => string;
  inviteMembersBtn: string;
  inviteMembersTooltip: string;
  noApiKeyBanner: string;
  goConfigureKey: string;
  translationFailed: (err: string) => string;
  emptyMessagesTitle: string;
  emptyMessagesSubtitle: string;
  translatingWith: (model: string) => string;
  translatedFrom: (lang: string) => string;
  localCacheTag: string;
  hideOriginal: string;
  showOriginal: string;
  composerPlaceholder: (langName: string) => string;
  sendMessageAria: string;

  // Group invite modal
  groupMembersTitle: (count: number) => string;
  inviteByEmailLabel: string;
  inviteBtn: string;
  addingBtn: string;
  invitedSuccess: (email: string) => string;
  inviteFailed: string;
  currentMembersHeading: string;
  promoteToOwnerBtn: string;
  removeMemberBtn: string;
  stepDownToMemberBtn: string;
  soleOwnerHint: string;
  promotedSuccess: (name: string) => string;
  removedSuccess: (name: string) => string;
  steppedDownSuccess: string;
  deleteGroupBtn: string;
  deleteGroupConfirmPrompt: string;
  confirmDeleteGroupBtn: string;
  deletingGroupBtn: string;
  pendingInviteSaved: (email: string) => string;
  pendingInvitesHeading: string;
  sendInviteEmailBtn: string;
  copyInviteLinkBtn: string;
  copiedLinkBtn: string;
  cancelInviteBtn: string;
  invitedSignupBanner: (groupName: string) => string;
  inviteEmailSubject: (groupName: string) => string;
  inviteEmailBody: (inviterName: string, groupName: string, link: string) => string;
  attachImageTooltip: string;
  removeImageAria: string;
  imageProcessFailed: string;

  // New room modal
  newRoomTitle: string;
  createGroupTab: string;
  directMessageTab: string;
  groupNameLabel: string;
  groupNamePlaceholder: string;
  initialMembersLabel: string;
  initialMembersHint: string;
  targetEmailLabel: string;
  actionFailed: string;

  // Settings modal
  settingsTitle: string;
  settingsLangLabel: string;
  settingsApiKeyLabel: string;
  getFreeKeyLink: string;
  showKeyAria: string;
  hideKeyAria: string;
  settingsApiKeyHint: string;
  settingsModelLabel: string;
  refreshModelsBtn: string;
  enterKeyFirst: string;
  fetchedModelsSuccess: (count: number) => string;
  fetchModelsFailed: string;
  autoTranslateTitle: string;
  autoTranslateDesc: string;
  testConnectionBtn: string;
  testingBtn: string;
  testSuccess: (ms: number, sample: string) => string;
  testFailed: string;
  clearCacheBtn: string;
  cacheClearedMsg: string;
  tokenUsageLabel: string;
  saveSettingsBtn: string;
  saveSettingsFailed: string;
}

const DICTIONARY: Record<SupportedLanguageCode, UiStrings> = {
  'zh-CN': {
    loading: '加载中...',
    cancel: '取消',
    confirm: '确定',
    save: '保存',
    saving: '保存中...',
    processing: '处理中...',
    close: '关闭',
    dismiss: '忽略',
    or: '或',
    meSuffix: ' (我)',
    ownerRole: '群主',
    memberRole: '成员',
    unnamedGroup: '未命名群聊',
    dmLabel: '私聊',

    authBadge: 'BYOK Gemini 实时多语言聊天',
    authTagline:
      '每个人选择自己的聊天语言。无论是双人私聊还是多国群聊，对方的消息都会在你的设备上通过你自己的 Gemini API Key 实时翻译成你的目标语言。',
    featureContextTitle: '上下文感知翻译',
    featureContextDesc:
      '默认采用极速 Flash-Lite 模型，结合最近聊天语境，兼顾低延迟与群聊翻译准确度。',
    featureByokTitle: '用户自带 Key（BYOK）',
    featureByokDesc:
      'API Key 绑定你的个人账号私有配置（仅本人可读），换设备登录自动同步，谁看谁付自己的 Token。',
    featureGroupTitle: '双人私聊 & 邮箱一键拉群',
    featureGroupDesc:
      '基于 Firebase Auth + Cloud Firestore 实时同步，直接通过邮箱邀请好友加入群聊。',
    currentMode: '当前模式：',
    modeFirebase: 'Firebase 实时后端',
    modeDemo: '本地多标签页 Demo',
    switchTo: (t) => `切换到 ${t}`,
    demoNotice:
      '尚未检测到 .env.local 中的 Firebase 配置，已自动启用本地多标签页 Demo 模式。你可以同时打开两个标签页，分别登录不同账号体验多语言群聊。',
    demoQuickAccounts: '一键以预设多语言账号进入（建议开两个标签页互发测试）：',
    signInTab: '登录',
    signUpTab: '注册新账号',
    displayNameLabel: '昵称',
    displayNamePlaceholder: '例如：Yuxuan',
    emailLabel: '邮箱',
    passwordLabel: '密码',
    passwordPlaceholderDemo: 'Demo 模式可留空',
    passwordPlaceholderMin: '至少 6 位',
    preferredLangSignUpLabel: '我的界面与接收聊天语言',
    createAccountBtn: '创建账号并进入',
    signInBtn: '登录',
    googleSignInBtn: '使用 Google 账号登录',
    authFailed: '登录失败，请检查信息',
    googleFailed: 'Google 登录失败',
    demoFailed: 'Demo 登录失败',

    newChatTooltip: '新建群聊 / 私聊',
    collapseSidebar: '收起侧边栏',
    expandSidebar: '展开侧边栏',
    noRoomsYet: '暂无会话，点击右上角 + 发起私聊或创建群聊。',
    noMessagesPreview: '暂无消息',
    configureKeyBtn: '点击配置 Gemini Key',
    settingsTooltip: '语言与 Gemini 设置',
    signOutTooltip: '退出登录',
    emptyStateTitle: '选择一个会话或新建群聊',
    emptyStateDesc: (lang) =>
      `在 LinguaFlow 中，大家各自用母语发送消息，系统会用你自己的 Gemini API Key 将所有消息实时翻译为 ${lang}。`,
    emptyStateCta: '创建群聊 / 发起私聊',

    memberCount: (n) => `${n} 人`,
    receivingLang: (lang) => `接收语言：${lang}`,
    inviteMembersBtn: '邀请成员',
    inviteMembersTooltip: '通过邮箱邀请成员加入群聊',
    noApiKeyBanner:
      '当前未填写个人 Gemini API Key，消息将显示原文。填入你自己的 Key 即可开启自动翻译。',
    goConfigureKey: '去设置 Key',
    translationFailed: (err) => `Gemini 翻译失败：${err}`,
    emptyMessagesTitle: '还没有消息，用你的母语发送第一条吧！',
    emptyMessagesSubtitle: '对方会自动用自己的 Gemini Key 翻译成他们选择的语言。',
    translatingWith: (model) => `正在使用 ${model} 翻译...`,
    translatedFrom: (lang) => `已译自 ${lang}`,
    localCacheTag: '本地缓存',
    hideOriginal: '隐藏原文',
    showOriginal: '查看原文',
    composerPlaceholder: (lang) =>
      `用 ${lang} 输入消息… (Enter 发送，Shift+Enter 换行)`,
    sendMessageAria: '发送消息',

    groupMembersTitle: (n) => `群成员与邮箱邀请 (${n})`,
    inviteByEmailLabel: '输入已注册用户的邮箱，直接拉入本群',
    inviteBtn: '邀请',
    addingBtn: '添加中...',
    invitedSuccess: (email) => `已将 ${email} 加入群聊！`,
    inviteFailed: '邀请失败',
    currentMembersHeading: '当前成员',
    promoteToOwnerBtn: '设为群主',
    removeMemberBtn: '移除',
    stepDownToMemberBtn: '降为成员',
    soleOwnerHint: '群内至少需要保留一位群主',
    promotedSuccess: (name) => `已将 ${name} 设为群主`,
    removedSuccess: (name) => `已将 ${name} 移出群聊`,
    steppedDownSuccess: '你已改为普通群成员',
    deleteGroupBtn: '删除群聊',
    deleteGroupConfirmPrompt: '确定要永久删除这个群聊及所有聊天记录吗？此操作不可撤销。',
    confirmDeleteGroupBtn: '确认删除',
    deletingGroupBtn: '删除中...',
    pendingInviteSaved: (email) =>
      `${email} 尚未注册。已保存待加入邀请——对方用该邮箱注册后将自动加入本群！`,
    pendingInvitesHeading: '待注册加入（完成注册后自动入群）',
    sendInviteEmailBtn: '发邮件邀请',
    copyInviteLinkBtn: '复制链接',
    copiedLinkBtn: '已复制',
    cancelInviteBtn: '撤销',
    invitedSignupBanner: (group) =>
      `你受邀加入群聊「${group}」，使用下方邮箱完成注册后将自动加入！`,
    inviteEmailSubject: (group) => `邀请你加入 LinguaFlow 群聊「${group}」`,
    inviteEmailBody: (inviter, group, link) =>
      `你好！${inviter} 邀请你加入 LinguaFlow 跨语言群聊「${group}」。\n\n点击下方链接完成注册后，系统会自动将你加入该群聊：\n${link}`,
    attachImageTooltip: '添加图片（每条消息最多 1 张）',
    removeImageAria: '移除图片',
    imageProcessFailed: '图片处理失败，请换一张图片重试',

    newRoomTitle: '新建群聊 / 发起私聊',
    createGroupTab: '创建群聊',
    directMessageTab: '双人私聊',
    groupNameLabel: '群聊名称',
    groupNamePlaceholder: '例如：Tokyo Trip / Product Sync',
    initialMembersLabel: '邀请成员邮箱（选填）',
    initialMembersHint:
      '支持输入多个已注册邮箱（逗号或换行分隔），也可以建群后随时在群内继续通过邮箱邀请。',
    targetEmailLabel: '对方注册邮箱',
    actionFailed: '操作失败',

    settingsTitle: '语言与 Gemini BYOK 设置',
    settingsLangLabel: '我的界面与接收聊天语言',
    settingsApiKeyLabel: '你的 Gemini API Key（绑定当前账号，跨设备同步）',
    getFreeKeyLink: '免费获取 Key',
    showKeyAria: '显示 Key',
    hideKeyAria: '隐藏 Key',
    settingsApiKeyHint:
      '保存在你当前账号的私有配置中（仅你本人可读、其他用户无法访问），换设备登录无需重复填写；不同账号也可填写同一个 Key。',
    settingsModelLabel: '翻译模型',
    refreshModelsBtn: '从我的 Key 拉取实时模型',
    enterKeyFirst: '请先填入你的 Gemini API Key',
    fetchedModelsSuccess: (n) => `已拉取 ${n} 个可用 Gemini 模型`,
    fetchModelsFailed: '拉取模型失败',
    autoTranslateTitle: '自动实时翻译',
    autoTranslateDesc: '收到非目标语言消息时自动调用 Gemini 翻译并写入本地缓存',
    testConnectionBtn: '测试 Gemini 连接',
    testingBtn: '测试中...',
    testSuccess: (ms, sample) => `连接成功 (${ms}ms) · 示例译文: "${sample}"`,
    testFailed: '连接失败',
    clearCacheBtn: '清空译文缓存',
    cacheClearedMsg: '已清空本地译文缓存与 Token 计数',
    tokenUsageLabel: '本设备累计消耗 Token',
    saveSettingsBtn: '保存设置',
    saveSettingsFailed: '保存设置失败',
  },

  en: {
    loading: 'Loading...',
    cancel: 'Cancel',
    confirm: 'Confirm',
    save: 'Save',
    saving: 'Saving...',
    processing: 'Working...',
    close: 'Close',
    dismiss: 'Dismiss',
    or: 'or',
    meSuffix: ' (You)',
    ownerRole: 'Owner',
    memberRole: 'Member',
    unnamedGroup: 'Untitled Group',
    dmLabel: 'Direct Message',

    authBadge: 'BYOK Real-Time Multilingual Chat',
    authTagline:
      'Pick your own language. In 1-on-1 or group chats, every message is translated in real time into your chosen language using your own Gemini API key.',
    featureContextTitle: 'Context-Aware Translation',
    featureContextDesc:
      'Defaults to ultra-fast Flash-Lite with recent chat context for natural, low-latency group translations.',
    featureByokTitle: 'Bring Your Own Key (BYOK)',
    featureByokDesc:
      'Your API key is stored privately per account (readable only by you) and syncs across devices. Each user pays only for their own tokens.',
    featureGroupTitle: 'DMs & Email Group Invites',
    featureGroupDesc:
      'Powered by Firebase Auth & Cloud Firestore for real-time sync. Add friends to group chats directly by email.',
    currentMode: 'Mode: ',
    modeFirebase: 'Firebase Live Backend',
    modeDemo: 'Local Multi-Tab Demo',
    switchTo: (t) => `Switch to ${t}`,
    demoNotice:
      'No Firebase config detected in .env.local — running in Local Multi-Tab Demo Mode. Open two browser tabs with different accounts to test live multilingual chat.',
    demoQuickAccounts: 'Quick demo accounts (open two tabs to test):',
    signInTab: 'Sign In',
    signUpTab: 'Create Account',
    displayNameLabel: 'Display Name',
    displayNamePlaceholder: 'e.g. Alex',
    emailLabel: 'Email',
    passwordLabel: 'Password',
    passwordPlaceholderDemo: 'Optional in Demo mode',
    passwordPlaceholderMin: 'At least 6 characters',
    preferredLangSignUpLabel: 'Interface & Chat Language',
    createAccountBtn: 'Create Account',
    signInBtn: 'Sign In',
    googleSignInBtn: 'Continue with Google',
    authFailed: 'Authentication failed. Please check your credentials.',
    googleFailed: 'Google sign-in failed',
    demoFailed: 'Demo sign-in failed',

    newChatTooltip: 'New Group / DM',
    collapseSidebar: 'Collapse sidebar',
    expandSidebar: 'Expand sidebar',
    noRoomsYet: 'No chats yet. Click + above to start a DM or group chat.',
    noMessagesPreview: 'No messages yet',
    configureKeyBtn: 'Set up Gemini Key',
    settingsTooltip: 'Language & Gemini Settings',
    signOutTooltip: 'Sign out',
    emptyStateTitle: 'Select a chat or create a group',
    emptyStateDesc: (lang) =>
      `Everyone writes in their own language on LinguaFlow — your Gemini API key translates incoming messages into ${lang} in real time.`,
    emptyStateCta: 'New Group / DM',

    memberCount: (n) => `${n} ${n === 1 ? 'member' : 'members'}`,
    receivingLang: (lang) => `Language: ${lang}`,
    inviteMembersBtn: 'Invite',
    inviteMembersTooltip: 'Invite members by email',
    noApiKeyBanner:
      'No Gemini API key configured yet — showing original messages. Add your own key to enable auto-translation.',
    goConfigureKey: 'Set API Key',
    translationFailed: (err) => `Gemini translation failed: ${err}`,
    emptyMessagesTitle: 'No messages yet — say hi in your own language!',
    emptyMessagesSubtitle:
      'Others will automatically read it in their chosen language using their own Gemini key.',
    translatingWith: (model) => `Translating with ${model}...`,
    translatedFrom: (lang) => `Translated from ${lang}`,
    localCacheTag: 'Cached',
    hideOriginal: 'Hide original',
    showOriginal: 'Show original',
    composerPlaceholder: (lang) =>
      `Write in ${lang}… (Enter to send, Shift+Enter for newline)`,
    sendMessageAria: 'Send message',

    groupMembersTitle: (n) => `Group Members & Email Invite (${n})`,
    inviteByEmailLabel: 'Enter a registered email to add directly to this group',
    inviteBtn: 'Invite',
    addingBtn: 'Adding...',
    invitedSuccess: (email) => `Added ${email} to the group!`,
    inviteFailed: 'Failed to invite member',
    currentMembersHeading: 'Current Members',
    promoteToOwnerBtn: 'Make Owner',
    removeMemberBtn: 'Remove',
    stepDownToMemberBtn: 'Step Down',
    soleOwnerHint: 'Group must keep at least one owner',
    promotedSuccess: (name) => `${name} is now a group owner`,
    removedSuccess: (name) => `Removed ${name} from the group`,
    steppedDownSuccess: 'You are now a regular member',
    deleteGroupBtn: 'Delete Group',
    deleteGroupConfirmPrompt:
      'Permanently delete this group and all its messages? This cannot be undone.',
    confirmDeleteGroupBtn: 'Confirm Delete',
    deletingGroupBtn: 'Deleting...',
    pendingInviteSaved: (email) =>
      `${email} isn't registered yet. Pending invite saved — they will automatically join this group once they sign up!`,
    pendingInvitesHeading: 'Pending Registration (Auto-joins on Sign-Up)',
    sendInviteEmailBtn: 'Send Email',
    copyInviteLinkBtn: 'Copy Link',
    copiedLinkBtn: 'Copied',
    cancelInviteBtn: 'Cancel',
    invitedSignupBanner: (group) =>
      `You've been invited to "${group}". Finish signing up with the email below to join automatically!`,
    inviteEmailSubject: (group) => `Join "${group}" on LinguaFlow`,
    inviteEmailBody: (inviter, group, link) =>
      `Hi! ${inviter} invited you to join the multilingual group "${group}" on LinguaFlow.\n\nSign up using the link below and you'll be added to the group automatically:\n${link}`,
    attachImageTooltip: 'Attach image (max 1 per message)',
    removeImageAria: 'Remove image',
    imageProcessFailed: 'Failed to process image. Please try another file.',

    newRoomTitle: 'New Group / Direct Message',
    createGroupTab: 'Create Group',
    directMessageTab: 'Direct Message',
    groupNameLabel: 'Group Name',
    groupNamePlaceholder: 'e.g. Tokyo Trip / Product Sync',
    initialMembersLabel: 'Invite Member Emails (Optional)',
    initialMembersHint:
      'Separate multiple registered emails with commas or new lines. You can also invite more anytime inside the group.',
    targetEmailLabel: 'Recipient Email',
    actionFailed: 'Operation failed',

    settingsTitle: 'Language & Gemini BYOK Settings',
    settingsLangLabel: 'Interface & Chat Translation Language',
    settingsApiKeyLabel: 'Your Gemini API Key (Synced to your account)',
    getFreeKeyLink: 'Get a free key',
    showKeyAria: 'Show key',
    hideKeyAria: 'Hide key',
    settingsApiKeyHint:
      'Stored in your private account settings (readable only by you) and synced across devices. Different accounts may use the same key.',
    settingsModelLabel: 'Translation Model',
    refreshModelsBtn: 'Fetch live models from my key',
    enterKeyFirst: 'Please enter your Gemini API key first',
    fetchedModelsSuccess: (n) => `Loaded ${n} available Gemini models`,
    fetchModelsFailed: 'Failed to fetch models',
    autoTranslateTitle: 'Auto Real-Time Translation',
    autoTranslateDesc:
      'Automatically translate incoming non-native messages with Gemini and cache locally',
    testConnectionBtn: 'Test Gemini Connection',
    testingBtn: 'Testing...',
    testSuccess: (ms, sample) => `Connected (${ms}ms) · Sample: "${sample}"`,
    testFailed: 'Connection failed',
    clearCacheBtn: 'Clear Cache',
    cacheClearedMsg: 'Cleared local translation cache & token counter',
    tokenUsageLabel: 'Tokens used on this device',
    saveSettingsBtn: 'Save Settings',
    saveSettingsFailed: 'Failed to save settings',
  },

  ja: {
    loading: '読み込み中...',
    cancel: 'キャンセル',
    confirm: '確定',
    save: '保存',
    saving: '保存中...',
    processing: '処理中...',
    close: '閉じる',
    dismiss: '閉じる',
    or: 'または',
    meSuffix: ' (自分)',
    ownerRole: 'オーナー',
    memberRole: 'メンバー',
    unnamedGroup: '名称未設定グループ',
    dmLabel: 'ダイレクトメッセージ',

    authBadge: 'BYOK Gemini リアルタイム多言語チャット',
    authTagline:
      '自分の言語を選ぶだけ。1対1でもグループチャットでも、相手のメッセージが自分の Gemini API キーでリアルタイムに翻訳されます。',
    featureContextTitle: '文脈を理解する翻訳',
    featureContextDesc:
      '超高速な Flash-Lite をデフォルト採用。直近の会話文脈を踏まえ、自然な翻訳を低遅延で実現します。',
    featureByokTitle: '自分のキーを利用（BYOK）',
    featureByokDesc:
      'API キーはアカウント専用の非公開設定に保存され、複数端末で自動同期。使った分だけ自分のトークンを消費します。',
    featureGroupTitle: 'DM & メールでグループ招待',
    featureGroupDesc:
      'Firebase Auth と Firestore でリアルタイム同期。メールアドレスで簡単にグループへ招待できます。',
    currentMode: 'モード：',
    modeFirebase: 'Firebase リアルタイム',
    modeDemo: 'ローカル Demo',
    switchTo: (t) => `${t} に切替`,
    demoNotice:
      '.env.local に Firebase 設定が見つからないため、ローカル Demo モードで起動しています。2つのタブを開いて別アカウントで試せます。',
    demoQuickAccounts: 'クイック Demo アカウント（2タブでテスト可能）：',
    signInTab: 'ログイン',
    signUpTab: '新規登録',
    displayNameLabel: '表示名',
    displayNamePlaceholder: '例：Kenji',
    emailLabel: 'メールアドレス',
    passwordLabel: 'パスワード',
    passwordPlaceholderDemo: 'Demo モードでは空欄可',
    passwordPlaceholderMin: '6文字以上',
    preferredLangSignUpLabel: '表示言語・翻訳先言語',
    createAccountBtn: 'アカウントを作成',
    signInBtn: 'ログイン',
    googleSignInBtn: 'Google でログイン',
    authFailed: 'ログインに失敗しました。入力内容を確認してください。',
    googleFailed: 'Google ログインに失敗しました',
    demoFailed: 'Demo ログインに失敗しました',

    newChatTooltip: '新規グループ / DM',
    collapseSidebar: 'サイドバーを閉じる',
    expandSidebar: 'サイドバーを開く',
    noRoomsYet: 'チャットがありません。右上の + から作成してください。',
    noMessagesPreview: 'メッセージなし',
    configureKeyBtn: 'Gemini Key を設定',
    settingsTooltip: '言語・Gemini 設定',
    signOutTooltip: 'ログアウト',
    emptyStateTitle: 'チャットを選択または作成',
    emptyStateDesc: (lang) =>
      `LinguaFlow では全員が自分の言語で送信し、あなたの Gemini API キーで自動的に ${lang} へ翻訳されます。`,
    emptyStateCta: 'グループ作成 / DM',

    memberCount: (n) => `${n} 人`,
    receivingLang: (lang) => `受信言語：${lang}`,
    inviteMembersBtn: 'メンバー招待',
    inviteMembersTooltip: 'メールアドレスでグループに招待',
    noApiKeyBanner:
      'Gemini API キーが未設定のため原文を表示しています。キーを設定すると自動翻訳が有効になります。',
    goConfigureKey: 'キーを設定',
    translationFailed: (err) => `Gemini 翻訳エラー：${err}`,
    emptyMessagesTitle: 'まだメッセージがありません。自分の言葉で送ってみましょう！',
    emptyMessagesSubtitle:
      '相手には、相手自身の Gemini キーで選択言語に翻訳されて表示されます。',
    translatingWith: (model) => `${model} で翻訳中...`,
    translatedFrom: (lang) => `${lang} から翻訳`,
    localCacheTag: 'キャッシュ',
    hideOriginal: '原文を隠す',
    showOriginal: '原文を見る',
    composerPlaceholder: (lang) =>
      `${lang} で入力… (Enter で送信、Shift+Enter で改行)`,
    sendMessageAria: '送信',

    groupMembersTitle: (n) => `メンバー一覧・メール招待 (${n})`,
    inviteByEmailLabel: '登録済みメールアドレスを入力してグループに追加',
    inviteBtn: '招待',
    addingBtn: '追加中...',
    invitedSuccess: (email) => `${email} をグループに追加しました！`,
    inviteFailed: '招待に失敗しました',
    currentMembersHeading: '参加中のメンバー',
    promoteToOwnerBtn: 'オーナーにする',
    removeMemberBtn: '削除',
    stepDownToMemberBtn: 'メンバーに戻る',
    soleOwnerHint: 'オーナーは最低1人必要です',
    promotedSuccess: (name) => `${name} をオーナーに設定しました`,
    removedSuccess: (name) => `${name} をグループから削除しました`,
    steppedDownSuccess: '一般メンバーに変更しました',
    deleteGroupBtn: 'グループを削除',
    deleteGroupConfirmPrompt:
      'このグループとすべてのメッセージを完全に削除しますか？元に戻せません。',
    confirmDeleteGroupBtn: '削除を確定',
    deletingGroupBtn: '削除中...',
    pendingInviteSaved: (email) =>
      `${email} は未登録です。招待を保存しました。このメールで登録すると自動でグループに参加します！`,
    pendingInvitesHeading: '登録待ちの招待（登録後に自動参加）',
    sendInviteEmailBtn: 'メール送信',
    copyInviteLinkBtn: 'リンクコピー',
    copiedLinkBtn: 'コピー済み',
    cancelInviteBtn: '取消',
    invitedSignupBanner: (group) =>
      `グループ「${group}」に招待されています。下のメールで登録を完了すると自動で参加します！`,
    inviteEmailSubject: (group) => `LinguaFlow グループ「${group}」への招待`,
    inviteEmailBody: (inviter, group, link) =>
      `${inviter} さんから LinguaFlow グループ「${group}」への招待が届きました。\n\n以下のリンクから登録を完了すると自動で参加します：\n${link}`,
    attachImageTooltip: '画像を添付（1メッセージ最大1枚）',
    removeImageAria: '画像を削除',
    imageProcessFailed: '画像の処理に失敗しました。別の画像をお試しください。',

    newRoomTitle: '新規グループ / DM',
    createGroupTab: 'グループ作成',
    directMessageTab: '1対1 DM',
    groupNameLabel: 'グループ名',
    groupNamePlaceholder: '例：Tokyo Trip / Product Sync',
    initialMembersLabel: '招待するメールアドレス（任意）',
    initialMembersHint:
      '複数の登録済みメールアドレスをカンマまたは改行区切りで入力できます。作成後もいつでも招待可能です。',
    targetEmailLabel: '相手のメールアドレス',
    actionFailed: '処理に失敗しました',

    settingsTitle: '言語と Gemini BYOK 設定',
    settingsLangLabel: 'インターフェース＆翻訳先言語',
    settingsApiKeyLabel: 'あなたの Gemini API キー（アカウント同期）',
    getFreeKeyLink: '無料でキーを取得',
    showKeyAria: 'キーを表示',
    hideKeyAria: 'キーを隠す',
    settingsApiKeyHint:
      '本人のみ閲覧可能な非公開設定に保存され、別端末でも自動同期されます。別アカウントで同じキーを使うことも可能です。',
    settingsModelLabel: '翻訳モデル',
    refreshModelsBtn: 'キーから利用可能モデルを取得',
    enterKeyFirst: '先に Gemini API キーを入力してください',
    fetchedModelsSuccess: (n) => `${n} 件の利用可能な Gemini モデルを取得しました`,
    fetchModelsFailed: 'モデルの取得に失敗しました',
    autoTranslateTitle: '自動リアルタイム翻訳',
    autoTranslateDesc:
      '他言語のメッセージを受信すると Gemini で自動翻訳しローカルにキャッシュします',
    testConnectionBtn: '接続テスト',
    testingBtn: 'テスト中...',
    testSuccess: (ms, sample) => `接続成功 (${ms}ms) · 訳例: "${sample}"`,
    testFailed: '接続に失敗しました',
    clearCacheBtn: 'キャッシュ削除',
    cacheClearedMsg: 'ローカル翻訳キャッシュとトークン集計をリセットしました',
    tokenUsageLabel: 'この端末での累計トークン',
    saveSettingsBtn: '設定を保存',
    saveSettingsFailed: '設定の保存に失敗しました',
  },

  ko: {
    loading: '불러오는 중...',
    cancel: '취소',
    confirm: '확인',
    save: '저장',
    saving: '저장 중...',
    processing: '처리 중...',
    close: '닫기',
    dismiss: '닫기',
    or: '또는',
    meSuffix: ' (나)',
    ownerRole: '방장',
    memberRole: '멤버',
    unnamedGroup: '이름 없는 그룹',
    dmLabel: '1:1 채팅',

    authBadge: 'BYOK Gemini 실시간 다국어 채팅',
    authTagline:
      '원하는 언어를 선택하세요. 1:1 채팅과 그룹 채팅 모두 상대방의 메시지가 내 Gemini API 키로 실시간 번역됩니다.',
    featureContextTitle: '문맥 기반 자연스러운 번역',
    featureContextDesc:
      '초고속 Flash-Lite 기본 탑재. 최근 대화 문맥을 반영해 빠르고 자연스럽게 번역합니다.',
    featureByokTitle: '개인 API 키 사용 (BYOK)',
    featureByokDesc:
      'API 키는 본인만 읽을 수 있는 계정 전용 비공개 설정에 저장되어 기기 간 동기화되며, 각자 자신의 토큰만 사용합니다.',
    featureGroupTitle: '1:1 채팅 & 이메일 그룹 초대',
    featureGroupDesc:
      'Firebase Auth & Firestore 실시간 동기화. 이메일 주소로 친구를 바로 그룹에 초대하세요.',
    currentMode: '현재 모드: ',
    modeFirebase: 'Firebase 실시간 백엔드',
    modeDemo: '로컬 멀티탭 Demo',
    switchTo: (t) => `${t}(으)로 전환`,
    demoNotice:
      '.env.local에 Firebase 설정이 없어 로컬 멀티탭 Demo 모드로 실행 중입니다. 탭 두 개를 열어 다국어 채팅을 체험해 보세요.',
    demoQuickAccounts: '빠른 Demo 계정 (탭 2개로 테스트):',
    signInTab: '로그인',
    signUpTab: '회원가입',
    displayNameLabel: '닉네임',
    displayNamePlaceholder: '예: Minjun',
    emailLabel: '이메일',
    passwordLabel: '비밀번호',
    passwordPlaceholderDemo: 'Demo 모드에서는 생략 가능',
    passwordPlaceholderMin: '6자 이상',
    preferredLangSignUpLabel: '인터페이스 및 채팅 번역 언어',
    createAccountBtn: '계정 만들기',
    signInBtn: '로그인',
    googleSignInBtn: 'Google로 계속하기',
    authFailed: '로그인에 실패했습니다. 정보를 확인해 주세요.',
    googleFailed: 'Google 로그인 실패',
    demoFailed: 'Demo 로그인 실패',

    newChatTooltip: '새 그룹 / 1:1 채팅',
    collapseSidebar: '사이드바 접기',
    expandSidebar: '사이드바 펼치기',
    noRoomsYet: '채팅방이 없습니다. 오른쪽 위 + 버튼으로 시작하세요.',
    noMessagesPreview: '메시지 없음',
    configureKeyBtn: 'Gemini Key 설정',
    settingsTooltip: '언어 및 Gemini 설정',
    signOutTooltip: '로그아웃',
    emptyStateTitle: '채팅방을 선택하거나 새로 만드세요',
    emptyStateDesc: (lang) =>
      `LinguaFlow에서는 모두가 모국어로 대화하고, 내 Gemini API 키가 모든 메시지를 실시간으로 ${lang}(으)로 번역합니다.`,
    emptyStateCta: '그룹 만들기 / 1:1 채팅',

    memberCount: (n) => `${n}명`,
    receivingLang: (lang) => `수신 언어: ${lang}`,
    inviteMembersBtn: '멤버 초대',
    inviteMembersTooltip: '이메일로 그룹 멤버 초대',
    noApiKeyBanner:
      'Gemini API 키가 설정되지 않아 원문이 표시됩니다. 키를 입력하면 자동 번역이 활성화됩니다.',
    goConfigureKey: '키 설정하기',
    translationFailed: (err) => `Gemini 번역 실패: ${err}`,
    emptyMessagesTitle: '아직 메시지가 없습니다. 편한 언어로 첫 인사를 보내보세요!',
    emptyMessagesSubtitle:
      '상대방은 자신의 Gemini 키로 설정한 언어로 자동 번역해 읽게 됩니다.',
    translatingWith: (model) => `${model}(으)로 번역 중...`,
    translatedFrom: (lang) => `${lang}에서 번역됨`,
    localCacheTag: '로컬 캐시',
    hideOriginal: '원문 숨기기',
    showOriginal: '원문 보기',
    composerPlaceholder: (lang) =>
      `${lang}(으)로 메시지 입력… (Enter 전송, Shift+Enter 줄바꿈)`,
    sendMessageAria: '메시지 전송',

    groupMembersTitle: (n) => `그룹 멤버 및 이메일 초대 (${n})`,
    inviteByEmailLabel: '가입된 사용자 이메일을 입력해 그룹에 바로 추가하세요',
    inviteBtn: '초대',
    addingBtn: '추가 중...',
    invitedSuccess: (email) => `${email}님을 그룹에 추가했습니다!`,
    inviteFailed: '초대에 실패했습니다',
    currentMembersHeading: '현재 멤버',
    promoteToOwnerBtn: '방장 지정',
    removeMemberBtn: '내보내기',
    stepDownToMemberBtn: '멤버로 전환',
    soleOwnerHint: '그룹에는 최소 1명의 방장이 필요합니다',
    promotedSuccess: (name) => `${name}님을 방장으로 지정했습니다`,
    removedSuccess: (name) => `${name}님을 그룹에서 내보냈습니다`,
    steppedDownSuccess: '일반 멤버로 전환되었습니다',
    deleteGroupBtn: '그룹 삭제',
    deleteGroupConfirmPrompt:
      '이 그룹과 모든 대화 기록을 영구적으로 삭제할까요? 되돌릴 수 없습니다.',
    confirmDeleteGroupBtn: '삭제 확인',
    deletingGroupBtn: '삭제 중...',
    pendingInviteSaved: (email) =>
      `${email}님은 아직 미가입 상태입니다. 초대가 저장되었으며, 해당 이메일로 가입하면 자동으로 그룹에 참여됩니다!`,
    pendingInvitesHeading: '가입 대기 중 (가입 시 자동 참여)',
    sendInviteEmailBtn: '이메일 보내기',
    copyInviteLinkBtn: '링크 복사',
    copiedLinkBtn: '복사됨',
    cancelInviteBtn: '취소',
    invitedSignupBanner: (group) =>
      `"${group}" 그룹에 초대되었습니다. 아래 이메일로 가입을 완료하면 자동으로 참여됩니다!`,
    inviteEmailSubject: (group) => `LinguaFlow "${group}" 그룹 초대`,
    inviteEmailBody: (inviter, group, link) =>
      `${inviter}님이 LinguaFlow 다국어 그룹 "${group}"에 초대했습니다.\n\n아래 링크에서 가입을 완료하면 자동으로 그룹에 참여됩니다:\n${link}`,
    attachImageTooltip: '이미지 첨부 (메시지당 최대 1장)',
    removeImageAria: '이미지 제거',
    imageProcessFailed: '이미지 처리에 실패했습니다. 다른 이미지를 시도해 주세요.',

    newRoomTitle: '새 그룹 / 1:1 채팅',
    createGroupTab: '그룹 만들기',
    directMessageTab: '1:1 채팅',
    groupNameLabel: '그룹 이름',
    groupNamePlaceholder: '예: Seoul Trip / Product Sync',
    initialMembersLabel: '초대할 멤버 이메일 (선택)',
    initialMembersHint:
      '여러 이메일은 쉼표나 줄바꿈으로 구분하세요. 그룹 생성 후에도 언제든 초대할 수 있습니다.',
    targetEmailLabel: '상대방 이메일',
    actionFailed: '요청에 실패했습니다',

    settingsTitle: '언어 및 Gemini BYOK 설정',
    settingsLangLabel: '인터페이스 및 채팅 번역 언어',
    settingsApiKeyLabel: '내 Gemini API 키 (계정 동기화)',
    getFreeKeyLink: '무료 키 발급',
    showKeyAria: '키 표시',
    hideKeyAria: '키 숨기기',
    settingsApiKeyHint:
      '본인만 접근 가능한 비공개 계정 설정에 저장되어 기기 간 동기화됩니다. 다른 계정과 같은 키를 공유해도 됩니다.',
    settingsModelLabel: '번역 모델',
    refreshModelsBtn: '내 키로 모델 목록 새로고침',
    enterKeyFirst: '먼저 Gemini API 키를 입력해 주세요',
    fetchedModelsSuccess: (n) => `사용 가능한 Gemini 모델 ${n}개를 불러왔습니다`,
    fetchModelsFailed: '모델 목록을 불러오지 못했습니다',
    autoTranslateTitle: '자동 실시간 번역',
    autoTranslateDesc:
      '다른 언어 메시지 수신 시 Gemini로 자동 번역하고 로컬에 캐시합니다',
    testConnectionBtn: 'Gemini 연결 테스트',
    testingBtn: '테스트 중...',
    testSuccess: (ms, sample) => `연결 성공 (${ms}ms) · 예시: "${sample}"`,
    testFailed: '연결 실패',
    clearCacheBtn: '캐시 비우기',
    cacheClearedMsg: '로컬 번역 캐시와 토큰 카운터를 초기화했습니다',
    tokenUsageLabel: '이 기기 누적 토큰 사용량',
    saveSettingsBtn: '설정 저장',
    saveSettingsFailed: '설정 저장에 실패했습니다',
  },

  es: {
    loading: 'Cargando...',
    cancel: 'Cancelar',
    confirm: 'Confirmar',
    save: 'Guardar',
    saving: 'Guardando...',
    processing: 'Procesando...',
    close: 'Cerrar',
    dismiss: 'Ignorar',
    or: 'o',
    meSuffix: ' (Tú)',
    ownerRole: 'Admin',
    memberRole: 'Miembro',
    unnamedGroup: 'Grupo sin nombre',
    dmLabel: 'Mensaje directo',

    authBadge: 'Chat multilingüe en tiempo real con BYOK',
    authTagline:
      'Elige tu idioma. En chats privados o grupales, cada mensaje se traduce al instante a tu idioma usando tu propia clave de Gemini API.',
    featureContextTitle: 'Traducción con contexto',
    featureContextDesc:
      'Usa Flash-Lite ultrarrápido por defecto con contexto reciente para traducciones naturales y de baja latencia.',
    featureByokTitle: 'Tu propia clave (BYOK)',
    featureByokDesc:
      'Tu API key se guarda de forma privada en tu cuenta (solo tú puedes leerla) y se sincroniza entre dispositivos.',
    featureGroupTitle: 'Chats 1 a 1 y grupos por correo',
    featureGroupDesc:
      'Sincronización en tiempo real con Firebase. Invita a amigos directamente con su correo electrónico.',
    currentMode: 'Modo: ',
    modeFirebase: 'Firebase en vivo',
    modeDemo: 'Demo local multipestaña',
    switchTo: (t) => `Cambiar a ${t}`,
    demoNotice:
      'No se encontró configuración de Firebase en .env.local; se activó el modo Demo local. Abre dos pestañas para probar el chat multilingüe.',
    demoQuickAccounts: 'Cuentas rápidas de Demo (abre dos pestañas):',
    signInTab: 'Iniciar sesión',
    signUpTab: 'Crear cuenta',
    displayNameLabel: 'Nombre',
    displayNamePlaceholder: 'Ej. Sofía',
    emailLabel: 'Correo electrónico',
    passwordLabel: 'Contraseña',
    passwordPlaceholderDemo: 'Opcional en modo Demo',
    passwordPlaceholderMin: 'Mínimo 6 caracteres',
    preferredLangSignUpLabel: 'Idioma de interfaz y chat',
    createAccountBtn: 'Crear cuenta',
    signInBtn: 'Iniciar sesión',
    googleSignInBtn: 'Continuar con Google',
    authFailed: 'Error al iniciar sesión. Verifica tus datos.',
    googleFailed: 'Error al iniciar sesión con Google',
    demoFailed: 'Error en modo Demo',

    newChatTooltip: 'Nuevo grupo / DM',
    collapseSidebar: 'Contraer barra lateral',
    expandSidebar: 'Expandir barra lateral',
    noRoomsYet: 'Sin chats aún. Pulsa + arriba para crear un grupo o DM.',
    noMessagesPreview: 'Sin mensajes',
    configureKeyBtn: 'Configurar clave Gemini',
    settingsTooltip: 'Idioma y ajustes de Gemini',
    signOutTooltip: 'Cerrar sesión',
    emptyStateTitle: 'Selecciona un chat o crea un grupo',
    emptyStateDesc: (lang) =>
      `En LinguaFlow cada persona escribe en su idioma y tu clave de Gemini traduce todo en tiempo real a ${lang}.`,
    emptyStateCta: 'Nuevo grupo / DM',

    memberCount: (n) => `${n} ${n === 1 ? 'miembro' : 'miembros'}`,
    receivingLang: (lang) => `Idioma: ${lang}`,
    inviteMembersBtn: 'Invitar',
    inviteMembersTooltip: 'Invitar miembros por correo',
    noApiKeyBanner:
      'No has configurado tu clave de Gemini API; se muestran los mensajes originales. Añade tu clave para activar la traducción automática.',
    goConfigureKey: 'Configurar clave',
    translationFailed: (err) => `Error de traducción: ${err}`,
    emptyMessagesTitle: 'Aún no hay mensajes. ¡Escribe el primero en tu idioma!',
    emptyMessagesSubtitle:
      'Los demás lo leerán traducido automáticamente a su idioma con su propia clave.',
    translatingWith: (model) => `Traduciendo con ${model}...`,
    translatedFrom: (lang) => `Traducido de ${lang}`,
    localCacheTag: 'Caché',
    hideOriginal: 'Ocultar original',
    showOriginal: 'Ver original',
    composerPlaceholder: (lang) =>
      `Escribe en ${lang}… (Enter para enviar, Shift+Enter nueva línea)`,
    sendMessageAria: 'Enviar mensaje',

    groupMembersTitle: (n) => `Miembros e invitación (${n})`,
    inviteByEmailLabel: 'Introduce el correo de un usuario registrado para añadirlo',
    inviteBtn: 'Invitar',
    addingBtn: 'Añadiendo...',
    invitedSuccess: (email) => `¡${email} se unió al grupo!`,
    inviteFailed: 'Error al invitar',
    currentMembersHeading: 'Miembros actuales',
    promoteToOwnerBtn: 'Hacer admin',
    removeMemberBtn: 'Eliminar',
    stepDownToMemberBtn: 'Pasar a miembro',
    soleOwnerHint: 'El grupo debe tener al menos un admin',
    promotedSuccess: (name) => `${name} ahora es admin del grupo`,
    removedSuccess: (name) => `${name} fue eliminado del grupo`,
    steppedDownSuccess: 'Ahora eres miembro normal',
    deleteGroupBtn: 'Eliminar grupo',
    deleteGroupConfirmPrompt:
      '¿Eliminar permanentemente este grupo y todos sus mensajes? Esta acción no se puede deshacer.',
    confirmDeleteGroupBtn: 'Confirmar eliminación',
    deletingGroupBtn: 'Eliminando...',
    pendingInviteSaved: (email) =>
      `${email} aún no está registrado. Invitación guardada: se unirá automáticamente al registrarse.`,
    pendingInvitesHeading: 'Pendientes de registro (se unen al registrarse)',
    sendInviteEmailBtn: 'Enviar correo',
    copyInviteLinkBtn: 'Copiar enlace',
    copiedLinkBtn: 'Copiado',
    cancelInviteBtn: 'Cancelar',
    invitedSignupBanner: (group) =>
      `Te invitaron al grupo "${group}". ¡Completa el registro con tu correo para unirte automáticamente!`,
    inviteEmailSubject: (group) => `Invitación al grupo "${group}" en LinguaFlow`,
    inviteEmailBody: (inviter, group, link) =>
      `¡Hola! ${inviter} te invitó a unirte al grupo "${group}" en LinguaFlow.\n\nRegístrate con este enlace y entrarás automáticamente:\n${link}`,
    attachImageTooltip: 'Adjuntar imagen (máx. 1 por mensaje)',
    removeImageAria: 'Quitar imagen',
    imageProcessFailed: 'Error al procesar la imagen. Intenta con otra.',

    newRoomTitle: 'Nuevo grupo / Mensaje directo',
    createGroupTab: 'Crear grupo',
    directMessageTab: 'Mensaje directo',
    groupNameLabel: 'Nombre del grupo',
    groupNamePlaceholder: 'Ej. Viaje a Tokio / Equipo',
    initialMembersLabel: 'Correos de miembros (opcional)',
    initialMembersHint:
      'Separa varios correos con comas o saltos de línea. También puedes invitar después dentro del grupo.',
    targetEmailLabel: 'Correo del contacto',
    actionFailed: 'Error en la operación',

    settingsTitle: 'Idioma y ajustes Gemini BYOK',
    settingsLangLabel: 'Idioma de interfaz y traducción',
    settingsApiKeyLabel: 'Tu Gemini API Key (sincronizada en tu cuenta)',
    getFreeKeyLink: 'Obtener clave gratis',
    showKeyAria: 'Mostrar clave',
    hideKeyAria: 'Ocultar clave',
    settingsApiKeyHint:
      'Se guarda en la configuración privada de tu cuenta (solo tú puedes leerla) y se sincroniza entre dispositivos.',
    settingsModelLabel: 'Modelo de traducción',
    refreshModelsBtn: 'Actualizar modelos con mi clave',
    enterKeyFirst: 'Primero introduce tu Gemini API Key',
    fetchedModelsSuccess: (n) => `Se cargaron ${n} modelos de Gemini`,
    fetchModelsFailed: 'Error al cargar modelos',
    autoTranslateTitle: 'Traducción automática en tiempo real',
    autoTranslateDesc:
      'Traduce automáticamente mensajes en otros idiomas y guárdalos en caché local',
    testConnectionBtn: 'Probar conexión',
    testingBtn: 'Probando...',
    testSuccess: (ms, sample) => `Conectado (${ms}ms) · Ejemplo: "${sample}"`,
    testFailed: 'Error de conexión',
    clearCacheBtn: 'Limpiar caché',
    cacheClearedMsg: 'Caché local y contador de tokens borrados',
    tokenUsageLabel: 'Tokens usados en este dispositivo',
    saveSettingsBtn: 'Guardar ajustes',
    saveSettingsFailed: 'Error al guardar ajustes',
  },

  fr: {
    loading: 'Chargement...',
    cancel: 'Annuler',
    confirm: 'Confirmer',
    save: 'Enregistrer',
    saving: 'Enregistrement...',
    processing: 'Traitement...',
    close: 'Fermer',
    dismiss: 'Ignorer',
    or: 'ou',
    meSuffix: ' (Vous)',
    ownerRole: 'Admin',
    memberRole: 'Membre',
    unnamedGroup: 'Groupe sans nom',
    dmLabel: 'Message direct',

    authBadge: 'Chat multilingue temps réel BYOK',
    authTagline:
      'Choisissez votre langue. En discussion privée ou en groupe, chaque message est traduit en temps réel avec votre propre clé API Gemini.',
    featureContextTitle: 'Traduction contextuelle',
    featureContextDesc:
      'Flash-Lite ultra-rapide par défaut, avec contexte récent pour des traductions naturelles à faible latence.',
    featureByokTitle: 'Votre propre clé (BYOK)',
    featureByokDesc:
      'Votre clé API est stockée dans les paramètres privés de votre compte (lisible uniquement par vous) et synchronisée entre vos appareils.',
    featureGroupTitle: 'DM et groupes par e-mail',
    featureGroupDesc:
      'Synchronisation temps réel avec Firebase. Invitez vos contacts dans un groupe directement par e-mail.',
    currentMode: 'Mode : ',
    modeFirebase: 'Firebase en ligne',
    modeDemo: 'Démo locale multi-onglets',
    switchTo: (t) => `Passer en ${t}`,
    demoNotice:
      'Aucune config Firebase détectée dans .env.local — mode Démo locale activé. Ouvrez deux onglets pour tester le chat multilingue.',
    demoQuickAccounts: 'Comptes Démo rapides (ouvrez 2 onglets) :',
    signInTab: 'Connexion',
    signUpTab: 'Créer un compte',
    displayNameLabel: 'Nom',
    displayNamePlaceholder: 'Ex. Camille',
    emailLabel: 'E-mail',
    passwordLabel: 'Mot de passe',
    passwordPlaceholderDemo: 'Optionnel en mode Démo',
    passwordPlaceholderMin: '6 caractères minimum',
    preferredLangSignUpLabel: 'Langue de l’interface et du chat',
    createAccountBtn: 'Créer le compte',
    signInBtn: 'Se connecter',
    googleSignInBtn: 'Continuer avec Google',
    authFailed: 'Échec de connexion. Vérifiez vos identifiants.',
    googleFailed: 'Échec de connexion Google',
    demoFailed: 'Échec de connexion Démo',

    newChatTooltip: 'Nouveau groupe / DM',
    collapseSidebar: 'Réduire la barre latérale',
    expandSidebar: 'Déplier la barre latérale',
    noRoomsYet: 'Aucune discussion. Cliquez sur + pour créer un groupe ou un DM.',
    noMessagesPreview: 'Aucun message',
    configureKeyBtn: 'Configurer la clé Gemini',
    settingsTooltip: 'Langue et paramètres Gemini',
    signOutTooltip: 'Déconnexion',
    emptyStateTitle: 'Sélectionnez ou créez une discussion',
    emptyStateDesc: (lang) =>
      `Sur LinguaFlow, chacun écrit dans sa langue et votre clé Gemini traduit les messages en temps réel en ${lang}.`,
    emptyStateCta: 'Nouveau groupe / DM',

    memberCount: (n) => `${n} ${n === 1 ? 'membre' : 'membres'}`,
    receivingLang: (lang) => `Langue : ${lang}`,
    inviteMembersBtn: 'Inviter',
    inviteMembersTooltip: 'Inviter des membres par e-mail',
    noApiKeyBanner:
      'Aucune clé API Gemini configurée — affichage des messages originaux. Ajoutez votre clé pour activer la traduction.',
    goConfigureKey: 'Configurer la clé',
    translationFailed: (err) => `Échec de traduction : ${err}`,
    emptyMessagesTitle: 'Aucun message — envoyez le premier dans votre langue !',
    emptyMessagesSubtitle:
      'Les autres membres le liront automatiquement dans leur langue avec leur propre clé.',
    translatingWith: (model) => `Traduction avec ${model}...`,
    translatedFrom: (lang) => `Traduit de ${lang}`,
    localCacheTag: 'Cache',
    hideOriginal: 'Masquer l’original',
    showOriginal: 'Voir l’original',
    composerPlaceholder: (lang) =>
      `Écrire en ${lang}… (Entrée pour envoyer, Maj+Entrée nouvelle ligne)`,
    sendMessageAria: 'Envoyer',

    groupMembersTitle: (n) => `Membres et invitation (${n})`,
    inviteByEmailLabel: 'Saisissez l’e-mail d’un utilisateur inscrit pour l’ajouter',
    inviteBtn: 'Inviter',
    addingBtn: 'Ajout...',
    invitedSuccess: (email) => `${email} a rejoint le groupe !`,
    inviteFailed: 'Échec de l’invitation',
    currentMembersHeading: 'Membres actuels',
    promoteToOwnerBtn: 'Nommer admin',
    removeMemberBtn: 'Retirer',
    stepDownToMemberBtn: 'Devenir membre',
    soleOwnerHint: 'Le groupe doit garder au moins un admin',
    promotedSuccess: (name) => `${name} est maintenant admin`,
    removedSuccess: (name) => `${name} a été retiré du groupe`,
    steppedDownSuccess: 'Vous êtes maintenant membre standard',
    deleteGroupBtn: 'Supprimer le groupe',
    deleteGroupConfirmPrompt:
      'Supprimer définitivement ce groupe et tous ses messages ? Cette action est irréversible.',
    confirmDeleteGroupBtn: 'Confirmer',
    deletingGroupBtn: 'Suppression...',
    pendingInviteSaved: (email) =>
      `${email} n’est pas encore inscrit. Invitation enregistrée : il rejoindra le groupe automatiquement après inscription !`,
    pendingInvitesHeading: 'En attente d’inscription (ajout auto)',
    sendInviteEmailBtn: 'Envoyer un e-mail',
    copyInviteLinkBtn: 'Copier le lien',
    copiedLinkBtn: 'Copié',
    cancelInviteBtn: 'Annuler',
    invitedSignupBanner: (group) =>
      `Vous êtes invité à rejoindre « ${group} ». Créez votre compte avec l’e-mail ci-dessous pour y accéder automatiquement !`,
    inviteEmailSubject: (group) => `Invitation au groupe « ${group} » sur LinguaFlow`,
    inviteEmailBody: (inviter, group, link) =>
      `Bonjour ! ${inviter} vous invite à rejoindre le groupe « ${group} » sur LinguaFlow.\n\nInscrivez-vous via ce lien pour rejoindre automatiquement le groupe :\n${link}`,
    attachImageTooltip: 'Joindre une image (1 max par message)',
    removeImageAria: 'Retirer l’image',
    imageProcessFailed: 'Échec du traitement de l’image. Essayez une autre image.',

    newRoomTitle: 'Nouveau groupe / Message direct',
    createGroupTab: 'Créer un groupe',
    directMessageTab: 'Message direct',
    groupNameLabel: 'Nom du groupe',
    groupNamePlaceholder: 'Ex. Voyage à Tokyo / Équipe',
    initialMembersLabel: 'E-mails des membres (facultatif)',
    initialMembersHint:
      'Séparez plusieurs e-mails par des virgules ou retours à la ligne. Vous pourrez aussi inviter plus tard.',
    targetEmailLabel: 'E-mail du destinataire',
    actionFailed: 'Échec de l’opération',

    settingsTitle: 'Langue et paramètres Gemini BYOK',
    settingsLangLabel: 'Langue de l’interface et de traduction',
    settingsApiKeyLabel: 'Votre clé API Gemini (synchronisée avec votre compte)',
    getFreeKeyLink: 'Obtenir une clé gratuite',
    showKeyAria: 'Afficher la clé',
    hideKeyAria: 'Masquer la clé',
    settingsApiKeyHint:
      'Stockée dans vos paramètres privés (lisible uniquement par vous) et synchronisée entre vos appareils.',
    settingsModelLabel: 'Modèle de traduction',
    refreshModelsBtn: 'Charger les modèles disponibles',
    enterKeyFirst: 'Veuillez d’abord saisir votre clé API Gemini',
    fetchedModelsSuccess: (n) => `${n} modèles Gemini disponibles chargés`,
    fetchModelsFailed: 'Impossible de charger les modèles',
    autoTranslateTitle: 'Traduction automatique en temps réel',
    autoTranslateDesc:
      'Traduit automatiquement les messages entrants et les met en cache localement',
    testConnectionBtn: 'Tester la connexion',
    testingBtn: 'Test...',
    testSuccess: (ms, sample) => `Connecté (${ms}ms) · Exemple : « ${sample} »`,
    testFailed: 'Échec de connexion',
    clearCacheBtn: 'Vider le cache',
    cacheClearedMsg: 'Cache local et compteur de tokens réinitialisés',
    tokenUsageLabel: 'Tokens utilisés sur cet appareil',
    saveSettingsBtn: 'Enregistrer',
    saveSettingsFailed: 'Échec de l’enregistrement',
  },

  de: {
    loading: 'Wird geladen...',
    cancel: 'Abbrechen',
    confirm: 'Bestätigen',
    save: 'Speichern',
    saving: 'Wird gespeichert...',
    processing: 'Wird verarbeitet...',
    close: 'Schließen',
    dismiss: 'Schließen',
    or: 'oder',
    meSuffix: ' (Du)',
    ownerRole: 'Admin',
    memberRole: 'Mitglied',
    unnamedGroup: 'Unbenannte Gruppe',
    dmLabel: 'Direktnachricht',

    authBadge: 'BYOK Echtzeit-Mehrsprachen-Chat',
    authTagline:
      'Wähle deine Sprache. Ob Einzel- oder Gruppenchat – jede Nachricht wird in Echtzeit mit deinem eigenen Gemini API-Key übersetzt.',
    featureContextTitle: 'Kontextbezogene Übersetzung',
    featureContextDesc:
      'Standardmäßig ultraschnelles Flash-Lite mit aktuellem Chat-Kontext für natürliche Übersetzungen.',
    featureByokTitle: 'Eigener API-Key (BYOK)',
    featureByokDesc:
      'Dein API-Key wird privat in deinem Konto gespeichert (nur für dich lesbar) und geräteübergreifend synchronisiert.',
    featureGroupTitle: 'DMs & Gruppen per E-Mail',
    featureGroupDesc:
      'Echtzeit-Sync über Firebase. Lade Freunde direkt per E-Mail in Gruppenchats ein.',
    currentMode: 'Modus: ',
    modeFirebase: 'Firebase Live-Backend',
    modeDemo: 'Lokaler Multi-Tab-Demo',
    switchTo: (t) => `Zu ${t} wechseln`,
    demoNotice:
      'Keine Firebase-Konfiguration in .env.local gefunden – lokaler Demo-Modus aktiv. Öffne zwei Tabs zum Testen.',
    demoQuickAccounts: 'Schnelle Demo-Konten (2 Tabs öffnen):',
    signInTab: 'Anmelden',
    signUpTab: 'Registrieren',
    displayNameLabel: 'Anzeigename',
    displayNamePlaceholder: 'z. B. Lukas',
    emailLabel: 'E-Mail',
    passwordLabel: 'Passwort',
    passwordPlaceholderDemo: 'Im Demo-Modus optional',
    passwordPlaceholderMin: 'Mindestens 6 Zeichen',
    preferredLangSignUpLabel: 'Oberflächen- & Chatsprache',
    createAccountBtn: 'Konto erstellen',
    signInBtn: 'Anmelden',
    googleSignInBtn: 'Mit Google fortfahren',
    authFailed: 'Anmeldung fehlgeschlagen. Bitte Daten prüfen.',
    googleFailed: 'Google-Anmeldung fehlgeschlagen',
    demoFailed: 'Demo-Anmeldung fehlgeschlagen',

    newChatTooltip: 'Neue Gruppe / DM',
    collapseSidebar: 'Seitenleiste einklappen',
    expandSidebar: 'Seitenleiste ausklappen',
    noRoomsYet: 'Noch keine Chats. Klicke oben auf +, um zu starten.',
    noMessagesPreview: 'Keine Nachrichten',
    configureKeyBtn: 'Gemini Key einrichten',
    settingsTooltip: 'Sprach- & Gemini-Einstellungen',
    signOutTooltip: 'Abmelden',
    emptyStateTitle: 'Chat auswählen oder Gruppe erstellen',
    emptyStateDesc: (lang) =>
      `Bei LinguaFlow schreibt jeder in seiner Sprache – dein Gemini API-Key übersetzt alles in Echtzeit auf ${lang}.`,
    emptyStateCta: 'Neue Gruppe / DM',

    memberCount: (n) => `${n} ${n === 1 ? 'Mitglied' : 'Mitglieder'}`,
    receivingLang: (lang) => `Sprache: ${lang}`,
    inviteMembersBtn: 'Einladen',
    inviteMembersTooltip: 'Mitglieder per E-Mail einladen',
    noApiKeyBanner:
      'Kein Gemini API-Key hinterlegt – Originalnachrichten werden angezeigt. Key hinzufügen für automatische Übersetzung.',
    goConfigureKey: 'Key einrichten',
    translationFailed: (err) => `Übersetzung fehlgeschlagen: ${err}`,
    emptyMessagesTitle: 'Noch keine Nachrichten – schreib einfach in deiner Sprache!',
    emptyMessagesSubtitle:
      'Andere lesen deine Nachricht automatisch in ihrer gewählten Sprache mit eigenem Key.',
    translatingWith: (model) => `Übersetze mit ${model}...`,
    translatedFrom: (lang) => `Übersetzt aus ${lang}`,
    localCacheTag: 'Cache',
    hideOriginal: 'Original ausblenden',
    showOriginal: 'Original anzeigen',
    composerPlaceholder: (lang) =>
      `Auf ${lang} schreiben… (Enter zum Senden, Shift+Enter Zeilenumbruch)`,
    sendMessageAria: 'Senden',

    groupMembersTitle: (n) => `Mitglieder & E-Mail-Einladung (${n})`,
    inviteByEmailLabel: 'Registrierte E-Mail-Adresse eingeben, um hinzuzufügen',
    inviteBtn: 'Einladen',
    addingBtn: 'Wird hinzugefügt...',
    invitedSuccess: (email) => `${email} wurde zur Gruppe hinzugefügt!`,
    inviteFailed: 'Einladung fehlgeschlagen',
    currentMembersHeading: 'Aktuelle Mitglieder',
    promoteToOwnerBtn: 'Zum Admin',
    removeMemberBtn: 'Entfernen',
    stepDownToMemberBtn: 'Als Mitglied',
    soleOwnerHint: 'Mindestens ein Admin muss in der Gruppe bleiben',
    promotedSuccess: (name) => `${name} ist jetzt Admin`,
    removedSuccess: (name) => `${name} wurde entfernt`,
    steppedDownSuccess: 'Du bist jetzt reguläres Mitglied',
    deleteGroupBtn: 'Gruppe löschen',
    deleteGroupConfirmPrompt:
      'Diese Gruppe und alle Nachrichten dauerhaft löschen? Dies kann nicht rückgängig gemacht werden.',
    confirmDeleteGroupBtn: 'Endgültig löschen',
    deletingGroupBtn: 'Wird gelöscht...',
    pendingInviteSaved: (email) =>
      `${email} ist noch nicht registriert. Einladung gespeichert – nach der Registrierung erfolgt der Beitritt automatisch!`,
    pendingInvitesHeading: 'Ausstehende Registrierung (Auto-Beitritt)',
    sendInviteEmailBtn: 'E-Mail senden',
    copyInviteLinkBtn: 'Link kopieren',
    copiedLinkBtn: 'Kopiert',
    cancelInviteBtn: 'Abbrechen',
    invitedSignupBanner: (group) =>
      `Du wurdest in die Gruppe „${group}“ eingeladen. Nach der Registrierung trittst du automatisch bei!`,
    inviteEmailSubject: (group) => `Einladung zur Gruppe „${group}“ auf LinguaFlow`,
    inviteEmailBody: (inviter, group, link) =>
      `Hallo! ${inviter} hat dich in die LinguaFlow-Gruppe „${group}“ eingeladen.\n\nRegistriere dich über diesen Link, um automatisch beizutreten:\n${link}`,
    attachImageTooltip: 'Bild anhängen (max. 1 pro Nachricht)',
    removeImageAria: 'Bild entfernen',
    imageProcessFailed: 'Bild konnte nicht verarbeitet werden. Bitte anderes Bild wählen.',

    newRoomTitle: 'Neue Gruppe / Direktnachricht',
    createGroupTab: 'Gruppe erstellen',
    directMessageTab: 'Direktnachricht',
    groupNameLabel: 'Gruppenname',
    groupNamePlaceholder: 'z. B. Tokyo Trip / Team',
    initialMembersLabel: 'Mitglieder-E-Mails (optional)',
    initialMembersHint:
      'Mehrere E-Mails mit Komma oder Zeilenumbruch trennen. Du kannst auch später weitere einladen.',
    targetEmailLabel: 'E-Mail des Empfängers',
    actionFailed: 'Aktion fehlgeschlagen',

    settingsTitle: 'Sprach- & Gemini BYOK-Einstellungen',
    settingsLangLabel: 'Oberflächen- & Übersetzungssprache',
    settingsApiKeyLabel: 'Dein Gemini API-Key (mit Konto synchronisiert)',
    getFreeKeyLink: 'Kostenlosen Key holen',
    showKeyAria: 'Key anzeigen',
    hideKeyAria: 'Key verbergen',
    settingsApiKeyHint:
      'Privat in deinem Konto gespeichert (nur für dich lesbar) und auf allen Geräten synchronisiert.',
    settingsModelLabel: 'Übersetzungsmodell',
    refreshModelsBtn: 'Modelle mit meinem Key abrufen',
    enterKeyFirst: 'Bitte zuerst deinen Gemini API-Key eingeben',
    fetchedModelsSuccess: (n) => `${n} verfügbare Gemini-Modelle geladen`,
    fetchModelsFailed: 'Modelle konnten nicht geladen werden',
    autoTranslateTitle: 'Automatische Echtzeit-Übersetzung',
    autoTranslateDesc:
      'Übersetzt fremdsprachige Nachrichten automatisch mit Gemini und speichert sie lokal im Cache',
    testConnectionBtn: 'Verbindung testen',
    testingBtn: 'Teste...',
    testSuccess: (ms, sample) => `Verbunden (${ms}ms) · Beispiel: "${sample}"`,
    testFailed: 'Verbindung fehlgeschlagen',
    clearCacheBtn: 'Cache leeren',
    cacheClearedMsg: 'Lokaler Übersetzungscache und Token-Zähler geleert',
    tokenUsageLabel: 'Verbrauchte Tokens auf diesem Gerät',
    saveSettingsBtn: 'Speichern',
    saveSettingsFailed: 'Speichern fehlgeschlagen',
  },
};

export function getUiStrings(langCode: string | undefined | null): UiStrings {
  return DICTIONARY[resolveSupportedLanguage(langCode)];
}

export function detectBrowserLanguage(): SupportedLanguageCode {
  if (typeof navigator === 'undefined') return 'zh-CN';
  return resolveSupportedLanguage(navigator.language);
}
