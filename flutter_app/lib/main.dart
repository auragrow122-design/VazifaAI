import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:cloud_functions/cloud_functions.dart';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:image_picker/image_picker.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'dart:convert';
import 'dart:io';
import 'widgets/dog_mascot_button.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();
  runApp(const VazifaAiApp());
}

class VazifaAiApp extends StatefulWidget {
  const VazifaAiApp({super.key});

  @override
  State<VazifaAiApp> createState() => _VazifaAiAppState();
}

class _VazifaAiAppState extends State<VazifaAiApp> {
  String _language = 'uz';
  ThemeMode _themeMode = ThemeMode.light;

  @override
  void initState() {
    super.initState();
    _loadPreferences();
  }

  Future<void> _loadPreferences() async {
    final prefs = await SharedPreferences.getInstance();
    setState(() {
      _language = prefs.getString('app_lang') ?? 'uz';
      _themeMode = (prefs.getBool('dark_mode') ?? false)
          ? ThemeMode.dark
          : ThemeMode.light;
    });
  }

  Future<void> _setLanguage(String lang) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('app_lang', lang);
    setState(() => _language = lang);
  }

  Future<void> _setThemeMode(ThemeMode mode) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('dark_mode', mode == ThemeMode.dark);
    setState(() => _themeMode = mode);
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'VazifaAI',
      debugShowCheckedModeBanner: false,
      themeMode: _themeMode,
      theme: ThemeData(
        useMaterial3: true,
        colorSchemeSeed: const Color(0xFF2563EB),
        brightness: Brightness.light,
      ),
      darkTheme: ThemeData(
        useMaterial3: true,
        colorSchemeSeed: const Color(0xFF3B82F6),
        brightness: Brightness.dark,
      ),
      home: AuthGate(
        language: _language,
        themeMode: _themeMode,
        onLanguageChanged: _setLanguage,
        onThemeChanged: _setThemeMode,
      ),
    );
  }
}

class AuthGate extends StatelessWidget {
  final String language;
  final ThemeMode themeMode;
  final ValueChanged<String> onLanguageChanged;
  final ValueChanged<ThemeMode> onThemeChanged;

  const AuthGate({
    super.key,
    required this.language,
    required this.themeMode,
    required this.onLanguageChanged,
    required this.onThemeChanged,
  });

  @override
  Widget build(BuildContext context) {
    return StreamBuilder<User?>(
      stream: FirebaseAuth.instance.authStateChanges(),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Scaffold(
            body: Center(child: CircularProgressIndicator()),
          );
        }
        final user = snapshot.data;
        if (user == null) {
          return GoogleLoginScreen(language: language);
        }
        return HomeShell(
          user: user,
          language: language,
          themeMode: themeMode,
          onLanguageChanged: onLanguageChanged,
          onThemeChanged: onThemeChanged,
        );
      },
    );
  }
}

class GoogleLoginScreen extends StatelessWidget {
  final String language;
  const GoogleLoginScreen({super.key, required this.language});

  Future<void> _signInWithGoogle(BuildContext context) async {
    final googleUser = await GoogleSignIn().signIn();
    if (googleUser == null) return;
    final googleAuth = await googleUser.authentication;
    final cred = GoogleAuthProvider.credential(
      accessToken: googleAuth.accessToken,
      idToken: googleAuth.idToken,
    );
    await FirebaseAuth.instance.signInWithCredential(cred);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.pets_rounded, size: 64, color: Color(0xFFD97706)),
              const SizedBox(height: 16),
              const Text(
                'VazifaAI',
                style: TextStyle(fontSize: 28, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 24),
              FilledButton.icon(
                onPressed: () => _signInWithGoogle(context),
                icon: const Icon(Icons.login),
                label: Text(
                  language == 'uz'
                      ? 'Google orqali kirish'
                      : language == 'ru'
                          ? 'Войти через Google'
                          : 'Sign in with Google',
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class HomeShell extends StatefulWidget {
  final User user;
  final String language;
  final ThemeMode themeMode;
  final ValueChanged<String> onLanguageChanged;
  final ValueChanged<ThemeMode> onThemeChanged;

  const HomeShell({
    super.key,
    required this.user,
    required this.language,
    required this.themeMode,
    required this.onLanguageChanged,
    required this.onThemeChanged,
  });

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _tab = 0;
  String? _activeConversationId;
  final _controller = TextEditingController();
  bool _sending = false;

  Future<void> _pickAndSendImage(ImageSource source) async {
    final picker = ImagePicker();
    final picked = await picker.pickImage(source: source, maxWidth: 1600, imageQuality: 85);
    if (picked == null) return;

    final file = File(picked.path);
    final bytes = await file.readAsBytes();
    final base64Img = base64Encode(bytes);

    final storageRef = FirebaseStorage.instance
        .ref('homework_images/${widget.user.uid}/${DateTime.now().millisecondsSinceEpoch}.jpg');
    await storageRef.putFile(file);
    final downloadUrl = await storageRef.getDownloadURL();

    setState(() => _sending = true);
    try {
      final callable = FirebaseFunctions.instance.httpsCallable('solveHomework');
      final res = await callable.call({
        'conversationId': _activeConversationId,
        'text': _controller.text.trim(),
        'imageBase64': base64Img,
        'imageMimeType': 'image/jpeg',
        'imageUrl': downloadUrl,
        'language': widget.language,
      });
      setState(() {
        _activeConversationId = res.data['conversationId'] as String?;
        _controller.clear();
      });
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final screens = [
      // Main Chat Screen
      Column(
        children: [
          Expanded(
            child: _activeConversationId == null
                ? const Center(child: Text('VazifaAI'))
                : StreamBuilder<QuerySnapshot>(
                    stream: FirebaseFirestore.instance
                        .collection('conversations')
                        .doc(_activeConversationId)
                        .collection('messages')
                        .orderBy('createdAt')
                        .snapshots(),
                    builder: (context, snap) {
                      final docs = snap.data?.docs ?? [];
                      return ListView.builder(
                        padding: const EdgeInsets.all(16),
                        itemCount: docs.length,
                        itemBuilder: (context, i) {
                          final data = docs[i].data() as Map<String, dynamic>;
                          final isUser = data['role'] == 'user';
                          return Align(
                            alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                            child: Card(
                              margin: const EdgeInsets.symmetric(vertical: 6),
                              child: Padding(
                                padding: const EdgeInsets.all(12),
                                child: Text('${data['text'] ?? ''}'),
                              ),
                            ),
                          );
                        },
                      );
                    },
                  ),
          ),
          Padding(
            padding: const EdgeInsets.all(12),
            child: Row(
              children: [
                DogMascotUploadButton(
                  label: widget.language == 'uz' ? 'Rasm' : 'Photo',
                  onPressed: () {
                    showModalBottomSheet(
                      context: context,
                      builder: (_) => SafeArea(
                        child: Wrap(
                          children: [
                            ListTile(
                              leading: const Icon(Icons.photo_library),
                              title: const Text('Gallery'),
                              onTap: () {
                                Navigator.pop(context);
                                _pickAndSendImage(ImageSource.gallery);
                              },
                            ),
                            ListTile(
                              leading: const Icon(Icons.camera_alt),
                              title: const Text('Camera'),
                              onTap: () {
                                Navigator.pop(context);
                                _pickAndSendImage(ImageSource.camera);
                              },
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: TextField(
                    controller: _controller,
                    decoration: const InputDecoration(hintText: '...'),
                  ),
                ),
                IconButton(
                  onPressed: _sending
                      ? null
                      : () async {
                          final txt = _controller.text.trim();
                          if (txt.isEmpty) return;
                          setState(() => _sending = true);
                          try {
                            final res = await FirebaseFunctions.instance
                                .httpsCallable('solveHomework')
                                .call({
                              'conversationId': _activeConversationId,
                              'text': txt,
                              'language': widget.language,
                            });
                            setState(() {
                              _activeConversationId = res.data['conversationId'] as String?;
                              _controller.clear();
                            });
                          } finally {
                            if (mounted) setState(() => _sending = false);
                          }
                        },
                  icon: const Icon(Icons.send),
                ),
              ],
            ),
          ),
        ],
      ),
      // History
      StreamBuilder<QuerySnapshot>(
        stream: FirebaseFirestore.instance
            .collection('conversations')
            .where('userId', isEqualTo: widget.user.uid)
            .orderBy('updatedAt', descending: true)
            .snapshots(),
        builder: (context, snap) {
          final docs = snap.data?.docs ?? [];
          return ListView.builder(
            itemCount: docs.length,
            itemBuilder: (_, i) {
              final doc = docs[i];
              return ListTile(
                title: Text('${doc['title']}'),
                onTap: () => setState(() {
                  _activeConversationId = doc.id;
                  _tab = 0;
                }),
                trailing: IconButton(
                  icon: const Icon(Icons.delete_outline),
                  onPressed: () => doc.reference.delete(),
                ),
              );
            },
          );
        },
      ),
      // VIP Screen
      Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Text(
            widget.user.email?.toLowerCase() == 'auragrow122@gmail.com'
                ? 'VIP Active — Unlimited daily images'
                : 'Regular Plan — 4 images/day',
          ),
        ),
      ),
      // Settings
      ListView(
        padding: const EdgeInsets.all(16),
        children: [
          DropdownButtonFormField<String>(
            value: widget.language,
            items: const [
              DropdownMenuItem(value: 'uz', child: Text("O'zbekcha")),
              DropdownMenuItem(value: 'ru', child: Text('Русский')),
              DropdownMenuItem(value: 'en', child: Text('English')),
            ],
            onChanged: (v) {
              if (v != null) widget.onLanguageChanged(v);
            },
          ),
          SwitchListTile(
            title: const Text('Dark Mode'),
            value: widget.themeMode == ThemeMode.dark,
            onChanged: (dark) =>
                widget.onThemeChanged(dark ? ThemeMode.dark : ThemeMode.light),
          ),
        ],
      ),
      // Profile
      Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(widget.user.displayName ?? ''),
            Text(widget.user.email ?? ''),
            const SizedBox(height: 16),
            OutlinedButton(
              onPressed: () => FirebaseAuth.instance.signOut(),
              child: const Text('Sign Out'),
            ),
          ],
        ),
      ),
    ];

    return Scaffold(
      appBar: AppBar(title: const Text('VazifaAI')),
      body: screens[_tab],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (i) => setState(() => _tab = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.chat_bubble_outline), label: 'Chat'),
          NavigationDestination(icon: Icon(Icons.history), label: 'History'),
          NavigationDestination(icon: Icon(Icons.workspace_premium), label: 'VIP'),
          NavigationDestination(icon: Icon(Icons.settings), label: 'Settings'),
          NavigationDestination(icon: Icon(Icons.person_outline), label: 'Profile'),
        ],
      ),
    );
  }
}
