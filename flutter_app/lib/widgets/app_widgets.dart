import 'dart:math' as math;
import 'package:flutter/material.dart';

import '../theme/app_colors.dart';
import '../theme/app_style.dart';

OutlineInputBorder _border(Color color, {double width = AppStyle.strokeWidth}) {
  return OutlineInputBorder(
    borderRadius: BorderRadius.circular(AppStyle.radiusSmall),
    borderSide: BorderSide(color: color, width: width),
  );
}

/// Text field in the app's dark style.
class AppTextField extends StatefulWidget {
  const AppTextField({
    super.key,
    required this.controller,
    required this.label,
    this.icon,
    this.keyboardType,
    this.obscure = false,
    this.validator,
    this.textInputAction,
    this.onSubmitted,
  });

  final TextEditingController controller;
  final String label;
  final IconData? icon;
  final TextInputType? keyboardType;
  final bool obscure;
  final String? Function(String?)? validator;
  final TextInputAction? textInputAction;
  final VoidCallback? onSubmitted;

  @override
  State<AppTextField> createState() => _AppTextFieldState();
}

class _AppTextFieldState extends State<AppTextField> {
  late bool _hidden = widget.obscure;
  bool _hovered = false;
  bool _focused = false;
  final FocusNode _focus = FocusNode();

  @override
  void initState() {
    super.initState();
    _focus.addListener(() => setState(() => _focused = _focus.hasFocus));
  }

  @override
  void dispose() {
    _focus.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MouseRegion(
      onEnter: (_) => setState(() => _hovered = true),
      onExit: (_) => setState(() => _hovered = false),
      child: AnimatedContainer(
        duration: AppStyle.motionFor(context),
        curve: Curves.easeOut,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(AppStyle.radiusSmall),
          boxShadow: _focused
              ? [
                  BoxShadow(
                    color: Colors.white.withAlpha(20),
                    blurRadius: 0,
                    spreadRadius: 1,
                  ),
                ]
              : null,
        ),
        child: TextFormField(
          focusNode: _focus,
          controller: widget.controller,
          keyboardType: widget.keyboardType,
          obscureText: _hidden,
          textInputAction: widget.textInputAction,
          validator: widget.validator,
          onFieldSubmitted:
              widget.onSubmitted == null ? null : (_) => widget.onSubmitted!(),
          style: const TextStyle(color: AppColors.text),
          cursorColor: Colors.white,
          decoration: InputDecoration(
            labelText: widget.label,
            labelStyle: const TextStyle(color: AppColors.muted),
            floatingLabelStyle: const TextStyle(color: AppColors.text),
            prefixIcon: widget.icon == null
                ? null
                : Icon(widget.icon, color: AppColors.muted),
            suffixIcon: widget.obscure
                ? IconButton(
                    icon: Icon(
                      _hidden
                          ? Icons.visibility_outlined
                          : Icons.visibility_off_outlined,
                      color: AppColors.muted,
                    ),
                    onPressed: () => setState(() => _hidden = !_hidden),
                  )
                : null,
            filled: true,
            fillColor: const Color(0xFF101010),
            border: _border(AppStyle.stroke),
            enabledBorder: _border(_hovered ? AppStyle.strokeHover : AppStyle.stroke),
            focusedBorder: _border(Colors.white, width: 1.2),
            errorBorder: _border(AppColors.danger),
            focusedErrorBorder: _border(AppColors.danger, width: 1.2),
          ),
        ),
      ),
    );
  }
}

/// Big primary button. Shows a spinner while [loading].
class PrimaryButton extends StatelessWidget {
  const PrimaryButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.loading = false,
    this.loadingLabel,
  });

  final String label;
  final String? loadingLabel;
  final VoidCallback? onPressed;
  final bool loading;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: double.infinity,
      height: 52,
      child: AppButton(
        label: label,
        loadingLabel: loadingLabel,
        onPressed: onPressed,
        loading: loading,
        fullWidth: true,
        minimumSize: const Size(0, 52),
        padding: const EdgeInsets.symmetric(horizontal: 20),
        fontSize: 16,
      ),
    );
  }
}

/// Error banner.
class ErrorBanner extends StatelessWidget {
  const ErrorBanner(this.message, {super.key});

  final String message;

  @override
  Widget build(BuildContext context) {
    return ShakeOnChange(
      trigger: message,
      child: GlassCard(
        blur: false,
        radius: AppStyle.radiusSmall,
        padding: const EdgeInsets.all(12),
        color: AppColors.alpha(0xFF5D6C, 0.12),
        borderColor: AppColors.alpha(0xFF5D6C, 0.5),
        hover: false,
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Icon(Icons.error_outline, color: AppColors.danger, size: 20),
            const SizedBox(width: 10),
            Expanded(
              child: Text(message, style: const TextStyle(color: AppColors.text)),
            ),
          ],
        ),
      ),
    );
  }
}

/// Card used on dashboards, forms and dialogs.
class InfoCard extends StatelessWidget {
  const InfoCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.hover = false,
    this.onTap,
    this.color,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final bool hover;
  final VoidCallback? onTap;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      width: double.infinity,
      padding: padding,
      hover: hover,
      onTap: onTap,
      color: color,
      child: child,
    );
  }
}

/// Fade + slide-up entrance animation like ThisSystem's `rise`.
class RiseIn extends StatefulWidget {
  const RiseIn({
    super.key,
    required this.child,
    this.delay = Duration.zero,
    this.duration = const Duration(milliseconds: 600),
    this.offset = 18,
  });

  final Widget child;
  final Duration delay;
  final Duration duration;
  final double offset;

  @override
  State<RiseIn> createState() => _RiseInState();
}

class _RiseInState extends State<RiseIn> with SingleTickerProviderStateMixin {
  late final AnimationController _c;
  late final Animation<double> _opacity;
  late final Animation<double> _y;

  @override
  void initState() {
    super.initState();
    _c = AnimationController(vsync: this, duration: widget.duration);
    final curve = CurvedAnimation(parent: _c, curve: Curves.easeOutCubic);
    _opacity = curve;
    _y = Tween<double>(begin: widget.offset, end: 0).animate(curve);
    if (widget.delay == Duration.zero) {
      _c.forward();
    } else {
      Future.delayed(widget.delay, () {
        if (mounted) _c.forward();
      });
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (MediaQuery.disableAnimationsOf(context)) return widget.child;
    return AnimatedBuilder(
      animation: _c,
      builder: (context, child) => Opacity(
        opacity: _opacity.value,
        child: Transform.translate(offset: Offset(0, _y.value), child: child),
      ),
      child: widget.child,
    );
  }
}

/// Shakes its child when [trigger] changes (for error feedback).
class ShakeOnChange extends StatefulWidget {
  const ShakeOnChange({super.key, required this.trigger, required this.child});
  final Object? trigger;
  final Widget child;

  @override
  State<ShakeOnChange> createState() => _ShakeOnChangeState();
}

class _ShakeOnChangeState extends State<ShakeOnChange> with SingleTickerProviderStateMixin {
  late final AnimationController _c;

  @override
  void initState() {
    super.initState();
    _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 450));
  }

  @override
  void didUpdateWidget(covariant ShakeOnChange oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.trigger != null && widget.trigger != oldWidget.trigger) {
      _c.forward(from: 0);
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _c,
      builder: (context, child) {
        final t = _c.value;
        final dx = t == 0 || t == 1 ? 0.0 : (math.sin(t * math.pi * 4) * 6 * (1 - t));
        return Transform.translate(offset: Offset(dx, 0), child: child);
      },
      child: widget.child,
    );
  }
}
