import 'dart:ui';

import 'package:flutter/material.dart';

import 'app_colors.dart';

const String appBackgroundAsset = 'assets/images/thisimage.jpeg';

class AppStyle {
  AppStyle._();

  static const double radius = 20;
  static const double radiusSmall = 12;

  static const LinearGradient headingGradient = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: [Color(0xFFFFFFFF), Color(0xFF5C5C5C)],
  );

  static const LinearGradient activeGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF1A1A1A), Color(0xFF141414)],
  );

  static const LinearGradient activeGradientHovered = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF222222), Color(0xFF1A1A1A)],
  );

  static const LinearGradient primaryGradient = LinearGradient(
    colors: [Color(0xFFF4F4F4), Color(0xFFDADADA)],
  );

  static const LinearGradient buttonGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFFF4F4F4), Color(0xFFE0E0E0)],
  );

  static const LinearGradient buttonGradientHovered = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFFFFFFFF), Color(0xFFEAEAEA)],
  );

  static const Color strokeDeep = Color(0xFF1A1A1A);
  static const Color stroke = Color(0xFF262626);
  static const Color strokeRaised = Color(0xFF333333);
  static const Color strokeHover = Color(0xFF4A4A4A);
  static const double strokeWidth = 1;

  static const Color darkBorder = stroke;
  static const Color hoverBorder = strokeHover;

  static Color brighten(Color color, [double amount = 0.08]) =>
      Color.lerp(color, Colors.white, amount) ?? color;

  static const List<BoxShadow> cardShadow = [
    BoxShadow(color: Color(0x33000000), blurRadius: 24, offset: Offset(0, 10)),
  ];

  static const List<BoxShadow> hoverShadow = [
    BoxShadow(color: Color(0x55000000), blurRadius: 30, offset: Offset(0, 14)),
  ];

  static const Color glass = Color(0xFF0D0D0D);
  static const Color glassRaised = Color(0xFF141414);
  static const Color glassDeep = Color(0xFF0A0A0A);

  static const Duration motion = Duration(milliseconds: 200);

  static Duration motionFor(BuildContext context) =>
      MediaQuery.disableAnimationsOf(context) ? Duration.zero : motion;

  static InputDecoration inputDecoration(
    String label, {
    IconData? icon,
    Color? borderColor,
    bool filled = true,
    bool dense = false,
  }) {
    final side = BorderSide(color: borderColor ?? stroke, width: strokeWidth);
    return InputDecoration(
      labelText: label,
      labelStyle: const TextStyle(color: AppColors.muted),
      floatingLabelStyle: const TextStyle(color: AppColors.text),
      hintStyle: const TextStyle(color: AppColors.hint),
      prefixIcon: icon == null ? null : Icon(icon, color: AppColors.muted),
      filled: filled,
      fillColor: filled ? const Color(0xFF101010) : null,
      contentPadding: dense
          ? const EdgeInsets.symmetric(horizontal: 12, vertical: 10)
          : const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(radiusSmall), borderSide: side),
      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(radiusSmall), borderSide: side),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(radiusSmall),
        borderSide: const BorderSide(color: Colors.white, width: 1.2),
      ),
      errorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(radiusSmall),
        borderSide: const BorderSide(color: AppColors.danger),
      ),
      focusedErrorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(radiusSmall),
        borderSide: const BorderSide(color: AppColors.danger, width: 1.2),
      ),
    );
  }
}

class AppBackground extends StatelessWidget {
  const AppBackground({super.key, required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Stack(
      fit: StackFit.expand,
      children: [
        const ColoredBox(color: AppColors.ink900),
        // subtle grid like ThisSystem
        IgnorePointer(
          child: CustomPaint(painter: _GridPainter()),
        ),
        const DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              stops: [0.0, 0.55, 1.0],
              colors: [Color(0x00050505), Color(0x00050505), Color(0xCC050505)],
            ),
          ),
        ),
        Positioned.fill(child: child),
      ],
    );
  }
}

class _GridPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = const Color(0xFF1A1A1A)
      ..strokeWidth = 1;
    const step = 64.0;
    for (double x = 0; x < size.width; x += step) {
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), paint);
    }
    for (double y = 0; y < size.height; y += step) {
      canvas.drawLine(Offset(0, y), Offset(size.width, y), paint);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class GlassCard extends StatefulWidget {
  const GlassCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.margin,
    this.width,
    this.height,
    this.constraints,
    this.alignment,
    this.radius = AppStyle.radius,
    this.color,
    this.hoverColor,
    this.borderColor,
    this.hoverBorderColor,
    this.blur = false,
    this.hover = false,
    this.hoverLift = true,
    this.glow = false,
    this.glowColor = Colors.white,
    this.clipBehavior = Clip.antiAlias,
    this.onTap,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final EdgeInsetsGeometry? margin;
  final double? width;
  final double? height;
  final BoxConstraints? constraints;
  final AlignmentGeometry? alignment;
  final double radius;
  final Color? color;
  final Color? hoverColor;
  final Color? borderColor;
  final Color? hoverBorderColor;
  final bool blur;
  final bool hover;
  final bool hoverLift;
  final bool glow;
  final Color glowColor;
  final Clip clipBehavior;
  final VoidCallback? onTap;

  @override
  State<GlassCard> createState() => _GlassCardState();
}

class _GlassCardState extends State<GlassCard> {
  bool _hovered = false;

  @override
  Widget build(BuildContext context) {
    final canHover = widget.hover || widget.onTap != null;
    final active = canHover && _hovered;
    final border = active
        ? (widget.hoverBorderColor ?? AppStyle.strokeHover)
        : (widget.borderColor ?? AppStyle.stroke);
    final base = widget.color ?? AppStyle.glass;
    final lifted = widget.hoverColor ?? AppStyle.glassRaised;
    final surface = active ? lifted : base;

    Widget content = widget.child;
    if (widget.glow) {
      content = Stack(
        children: [
          Positioned(
            right: -40,
            top: -40,
            child: AnimatedContainer(
              duration: AppStyle.motionFor(context),
              width: active ? 140 : 100,
              height: active ? 140 : 100,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: RadialGradient(
                  colors: [
                    widget.glowColor.withAlpha(active ? 35 : 20),
                    Colors.transparent,
                  ],
                ),
              ),
            ),
          ),
          widget.child,
        ],
      );
    }

    Widget panel = AnimatedContainer(
      duration: AppStyle.motionFor(context),
      curve: Curves.easeOut,
      margin: widget.margin,
      width: widget.width,
      height: widget.height,
      constraints: widget.constraints,
      alignment: widget.alignment,
      padding: widget.padding,
      transform: active && widget.hoverLift
          ? Matrix4.translationValues(0, -2, 0)
          : Matrix4.identity(),
      transformAlignment: Alignment.center,
      clipBehavior: widget.clipBehavior,
      decoration: BoxDecoration(
        color: surface,
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [surface, Color.lerp(surface, const Color(0xFF050505), 0.3) ?? surface],
        ),
        borderRadius: BorderRadius.circular(widget.radius),
        border: Border.all(color: border, width: AppStyle.strokeWidth),
        boxShadow: active ? AppStyle.hoverShadow : AppStyle.cardShadow,
      ),
      child: content,
    );

    if (widget.blur) {
      panel = ClipRRect(
        borderRadius: BorderRadius.circular(widget.radius),
        clipBehavior: widget.clipBehavior,
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 10, sigmaY: 10),
          child: panel,
        ),
      );
    }

    if (canHover) {
      panel = MouseRegion(
        cursor: widget.onTap != null ? SystemMouseCursors.click : SystemMouseCursors.basic,
        onEnter: (_) => setState(() => _hovered = true),
        onExit: (_) => setState(() => _hovered = false),
        child: panel,
      );
    }

    if (widget.onTap != null) {
      panel = GestureDetector(onTap: widget.onTap, child: panel);
    }
    return panel;
  }
}

class GradientText extends StatelessWidget {
  const GradientText(
    this.text, {
    super.key,
    this.style = const TextStyle(fontSize: 28, fontWeight: FontWeight.w600, letterSpacing: -0.8),
    this.textAlign,
    this.maxLines,
    this.overflow,
  });

  final String text;
  final TextStyle style;
  final TextAlign? textAlign;
  final int? maxLines;
  final TextOverflow? overflow;

  @override
  Widget build(BuildContext context) {
    return ShaderMask(
      blendMode: BlendMode.srcIn,
      shaderCallback: (bounds) => AppStyle.headingGradient.createShader(bounds),
      child: Text(
        text,
        style: style.copyWith(color: Colors.white),
        textAlign: textAlign,
        maxLines: maxLines,
        overflow: overflow,
      ),
    );
  }
}

class GlassTextPanel extends StatelessWidget {
  const GlassTextPanel({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(12),
    this.radius = AppStyle.radiusSmall,
    this.color,
    this.border,
    this.sigma = 10,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final double radius;
  final Color? color;
  final Color? border;
  final double sigma;

  @override
  Widget build(BuildContext context) {
    final tint = color ?? AppStyle.glassRaised;
    return ClipRRect(
      borderRadius: BorderRadius.circular(radius),
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: sigma, sigmaY: sigma),
        child: Container(
          padding: padding,
          decoration: BoxDecoration(
            color: tint,
            borderRadius: BorderRadius.circular(radius),
            border: Border.all(color: border ?? AppStyle.stroke, width: AppStyle.strokeWidth),
          ),
          child: child,
        ),
      ),
    );
  }
}

enum AppButtonVariant { primary, outline, dangerOutline, danger, tonal, text }

class AppButton extends StatefulWidget {
  const AppButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
    this.loading = false,
    this.loadingLabel,
    this.variant = AppButtonVariant.primary,
    this.minimumSize = const Size(0, 40),
    this.padding = const EdgeInsets.symmetric(horizontal: 16),
    this.fullWidth = false,
    this.fontSize = 13,
  });

  final String label;
  final String? loadingLabel;
  final VoidCallback? onPressed;
  final IconData? icon;
  final bool loading;
  final AppButtonVariant variant;
  final Size minimumSize;
  final EdgeInsetsGeometry padding;
  final bool fullWidth;
  final double fontSize;

  @override
  State<AppButton> createState() => _AppButtonState();
}

class _AppButtonState extends State<AppButton> {
  bool _hovered = false;

  @override
  Widget build(BuildContext context) {
    final disabled = widget.onPressed == null || widget.loading;
    final action = disabled ? null : widget.onPressed;
    final spinnerColor = widget.variant == AppButtonVariant.primary ? const Color(0xFF0A0A0A) : Colors.white;
    final spinner = SizedBox(
      width: 15, height: 15,
      child: CircularProgressIndicator(strokeWidth: 2, color: spinnerColor),
    );
    final icon = widget.loading ? spinner : (widget.icon == null ? null : Icon(widget.icon, size: 16));
    final label = widget.loading ? (widget.loadingLabel ?? widget.label) : widget.label;
    final textStyle = TextStyle(fontSize: widget.fontSize, fontWeight: FontWeight.w600);

    Widget button;
    switch (widget.variant) {
      case AppButtonVariant.primary:
        button = FilledButton.icon(
          onPressed: action,
          icon: icon ?? const SizedBox.shrink(),
          label: Text(label),
          style: FilledButton.styleFrom(
            backgroundColor: _hovered ? Colors.white : const Color(0xFFF4F4F4),
            foregroundColor: const Color(0xFF0A0A0A),
            minimumSize: widget.minimumSize,
            padding: widget.padding,
            elevation: 0,
            textStyle: textStyle,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppStyle.radiusSmall)),
          ),
        );
        break;
      case AppButtonVariant.outline:
        button = OutlinedButton.icon(
          onPressed: action,
          icon: icon ?? const SizedBox.shrink(),
          label: Text(label),
          style: OutlinedButton.styleFrom(
            foregroundColor: AppColors.text,
            backgroundColor: _hovered ? const Color(0xFF1A1A1A) : Colors.transparent,
            side: BorderSide(color: _hovered ? AppStyle.strokeHover : AppStyle.stroke),
            minimumSize: widget.minimumSize,
            padding: widget.padding,
            textStyle: textStyle,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppStyle.radiusSmall)),
          ),
        );
        break;
      case AppButtonVariant.dangerOutline:
        button = OutlinedButton.icon(
          onPressed: action,
          icon: icon ?? const SizedBox.shrink(),
          label: Text(label),
          style: OutlinedButton.styleFrom(
            foregroundColor: AppColors.danger,
            backgroundColor: _hovered ? AppColors.alpha(0xFF5D6C, 0.12) : Colors.transparent,
            side: BorderSide(color: _hovered ? AppColors.danger : AppColors.alpha(0xFF5D6C, 0.5)),
            minimumSize: widget.minimumSize,
            padding: widget.padding,
            textStyle: textStyle,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppStyle.radiusSmall)),
          ),
        );
        break;
      case AppButtonVariant.danger:
        button = FilledButton.icon(
          onPressed: action,
          icon: icon ?? const SizedBox.shrink(),
          label: Text(label),
          style: FilledButton.styleFrom(
            backgroundColor: _hovered ? const Color(0xFFFF7A86) : AppColors.danger,
            foregroundColor: Colors.white,
            minimumSize: widget.minimumSize,
            padding: widget.padding,
            textStyle: textStyle,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppStyle.radiusSmall)),
          ),
        );
        break;
      case AppButtonVariant.tonal:
        button = FilledButton.tonalIcon(
          onPressed: action,
          icon: icon ?? const SizedBox.shrink(),
          label: Text(label),
          style: FilledButton.styleFrom(
            backgroundColor: _hovered ? const Color(0xFF222222) : const Color(0xFF1A1A1A),
            foregroundColor: Colors.white,
            minimumSize: widget.minimumSize,
            padding: widget.padding,
            textStyle: textStyle,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(AppStyle.radiusSmall),
              side: BorderSide(color: _hovered ? AppStyle.strokeHover : AppStyle.stroke),
            ),
          ),
        );
        break;
      case AppButtonVariant.text:
        button = TextButton.icon(
          onPressed: action,
          icon: icon ?? const SizedBox.shrink(),
          label: Text(label),
          style: TextButton.styleFrom(
            foregroundColor: AppColors.text,
            minimumSize: widget.minimumSize,
            padding: widget.padding,
            textStyle: textStyle,
          ),
        );
        break;
    }

    return MouseRegion(
      onEnter: disabled ? null : (_) => setState(() => _hovered = true),
      onExit: disabled ? null : (_) => setState(() => _hovered = false),
      child: AnimatedSlide(
        offset: !disabled && _hovered ? const Offset(0, -0.04) : Offset.zero,
        duration: AppStyle.motionFor(context),
        curve: Curves.easeOut,
        child: widget.fullWidth ? SizedBox(width: double.infinity, child: button) : button,
      ),
    );
  }
}

class AvatarTile extends StatefulWidget {
  const AvatarTile(this.name, {super.key, this.size = 42, this.classTile = false, this.hovered});
  final String name;
  final double size;
  final bool classTile;
  final bool? hovered;

  @override
  State<AvatarTile> createState() => _AvatarTileState();
}

class _AvatarTileState extends State<AvatarTile> {
  bool _localHovered = false;
  @override
  Widget build(BuildContext context) {
    final active = widget.hovered ?? _localHovered;
    final parts = widget.name.trim().split(RegExp(r'\s+')).where((p) => p.isNotEmpty);
    final initials = parts.take(2).map((p) => p[0].toUpperCase()).join();
    final text = initials.isEmpty ? '?' : initials;
    final radius = widget.classTile ? 12.0 : 100.0;

    return MouseRegion(
      onEnter: widget.hovered == null ? (_) => setState(() => _localHovered = true) : null,
      onExit: widget.hovered == null ? (_) => setState(() => _localHovered = false) : null,
      child: AnimatedContainer(
        duration: AppStyle.motionFor(context),
        width: widget.size, height: widget.size, alignment: Alignment.center,
        transform: active ? (Matrix4.identity()..scale(1.05)) : Matrix4.identity(),
        transformAlignment: Alignment.center,
        decoration: BoxDecoration(
          color: active ? const Color(0xFF2A2A2A) : const Color(0xFF1A1A1A),
          borderRadius: BorderRadius.circular(radius),
          border: Border.all(color: active ? AppStyle.strokeHover : AppStyle.stroke),
        ),
        child: Text(text, style: TextStyle(color: AppColors.text, fontSize: widget.size * 0.34, fontWeight: FontWeight.w700)),
      ),
    );
  }
}

class AppPill extends StatelessWidget {
  const AppPill(this.label, {super.key, this.kind = AppPillKind.section, this.icon});
  final String label;
  final AppPillKind kind;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    final (bg, fg, border) = switch (kind) {
      AppPillKind.gold => (const Color(0xFF1A1A1A), Colors.white, AppStyle.strokeRaised),
      AppPillKind.warning => (AppColors.alpha(0xF5C518, 0.14), AppColors.warn, AppColors.alpha(0xF5C518, 0.35)),
      AppPillKind.section => (const Color(0xFF101010), AppColors.label, AppStyle.stroke),
      AppPillKind.lime => (AppColors.alpha(0x3ECF9A, 0.12), AppColors.ok, AppColors.alpha(0x3ECF9A, 0.3)),
      AppPillKind.danger => (AppColors.alpha(0xFF5D6C, 0.12), AppColors.danger, AppColors.alpha(0xFF5D6C, 0.3)),
      AppPillKind.muted => (const Color(0xFF101010), AppColors.muted, AppStyle.stroke),
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: border, width: 1),
      ),
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        if (icon != null) ...[Icon(icon, size: 12, color: fg), const SizedBox(width: 5)],
        Text(label, style: TextStyle(color: fg, fontSize: 11, fontWeight: FontWeight.w600)),
      ]),
    );
  }
}

enum AppPillKind { gold, warning, section, lime, danger, muted }
