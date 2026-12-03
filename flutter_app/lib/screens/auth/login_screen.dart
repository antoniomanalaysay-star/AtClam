import 'package:flutter/material.dart';

import '../../services/api_client.dart';
import '../../services/session.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_style.dart';
import '../../utils/validators.dart';
import '../../widgets/app_widgets.dart';
import '../../widgets/server_address_field.dart';
import 'auth_hero.dart';
import 'register_screen.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _email = TextEditingController();
  final _password = TextEditingController();

  bool _loading = false;
  String? _error;

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      await Session.instance.login(_email.text.trim(), _password.text);
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return AuthLayout(
      hero: const AuthHero(
        title: 'A Camera-Based Classroom\nAttendance & Management System',
        description:
            'Recognize students at the door, keep a clean attendance calendar '
            'for every class, and give teachers and students their own workspace.',
        points: [
          'Face registration with 3 photos',
          'Live recognition with blink check',
          'Color-coded monthly attendance',
          'Announcements, excuses & class codes',
        ],
        footer: null,
      ),
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            RiseIn(delay: const Duration(milliseconds: 100), child: const GradientText('Welcome back', style: TextStyle(fontSize: 28, fontWeight: FontWeight.w800, letterSpacing: -0.5))),
            const SizedBox(height: 8),
            RiseIn(delay: const Duration(milliseconds: 180), child: const GlassTextPanel(padding: EdgeInsets.all(10), child: Text('Log in with the username or email and password you created.', style: TextStyle(color: AppColors.muted, height: 1.5)))),
            const SizedBox(height: 28),
            RiseIn(delay: const Duration(milliseconds: 260), child: AppTextField(controller: _email, label: 'Username or email', icon: Icons.person_outline, textInputAction: TextInputAction.next, validator: (v) => requiredField(v, 'Username or email'))),
            const SizedBox(height: 16),
            RiseIn(delay: const Duration(milliseconds: 340), child: AppTextField(controller: _password, label: 'Password', icon: Icons.lock_outline, obscure: true, textInputAction: TextInputAction.done, onSubmitted: _submit, validator: (v) => requiredField(v, 'Password'))),
            const SizedBox(height: 10),
            RiseIn(delay: const Duration(milliseconds: 400), child: Align(alignment: Alignment.centerRight, child: AppButton(label: 'Forgot password?', variant: AppButtonVariant.text, fontSize: 12, padding: const EdgeInsets.symmetric(horizontal: 8), onPressed: () {}))),
            RiseIn(delay: const Duration(milliseconds: 440), child: const ServerAddressField()),
            if (_error != null) ...[
              const SizedBox(height: 8),
              ErrorBanner(_error!),
            ],
            const SizedBox(height: 12),
            RiseIn(delay: const Duration(milliseconds: 500), child: PrimaryButton(label: 'Log in', loadingLabel: 'Logging in...', loading: _loading, onPressed: _submit)),
            const SizedBox(height: 14),
            RiseIn(delay: const Duration(milliseconds: 560), child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              const Text('No account yet? ', style: TextStyle(color: AppColors.muted)),
              AppButton(label: 'Create one', variant: AppButtonVariant.text, fontSize: 12, padding: const EdgeInsets.symmetric(horizontal: 8), onPressed: _loading ? null : () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => const RegisterScreen()))),
            ])),
          ],
        ),
      ),
    );
  }
}
