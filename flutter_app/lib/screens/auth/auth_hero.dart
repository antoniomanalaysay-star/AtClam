import 'package:flutter/material.dart';

import '../../theme/app_colors.dart';
import '../../theme/app_style.dart';
import '../../widgets/clam_logo.dart';

class AuthHero extends StatelessWidget {
  const AuthHero({super.key, required this.title, required this.description, required this.points, this.footer});
  final String title;
  final String description;
  final List<String> points;
  final Widget? footer;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        color: AppColors.ink800,
        border: Border(right: BorderSide(color: AppStyle.stroke)),
      ),
      child: LayoutBuilder(builder: (context, constraints) {
        return Stack(children: [
          const Positioned(top: 40, left: 40, child: _SpinningStar(size: 220)),
          SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 48, vertical: 40),
          child: ConstrainedBox(
            constraints: BoxConstraints(minHeight: constraints.maxHeight - 80),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Row(children: [
                  const ClamLogo(size: 54),
                  const SizedBox(width: 14),
                  RichText(text: const TextSpan(children: [
                    TextSpan(text: 'AtClam\n', style: TextStyle(color: AppColors.text, fontSize: 26, fontWeight: FontWeight.w700, height: 1)),
                    TextSpan(text: 'CLASSROOM ATTENDANCE', style: TextStyle(color: AppColors.muted, fontSize: 11, letterSpacing: 1.4)),
                  ])),
                ]),
                const SizedBox(height: 36),
                GradientText(title, style: const TextStyle(fontSize: 38, fontWeight: FontWeight.w700, height: 1.12, letterSpacing: -0.5)),
                const SizedBox(height: 18),
                GlassTextPanel(
                  padding: const EdgeInsets.all(14),
                  child: Text(description, style: const TextStyle(color: AppColors.muted, fontSize: 15, height: 1.6)),
                ),
                const SizedBox(height: 30),
                ...points.asMap().entries.map((e) => _HeroPoint(number: e.key + 1, text: e.value)),
                if (footer != null) ...[const SizedBox(height: 24), footer!],
              ],
            ),
          ),
        ),
        ]);
      }),
    );
  }
}

class _HeroPoint extends StatefulWidget {
  const _HeroPoint({required this.number, required this.text});
  final int number;
  final String text;
  @override
  State<_HeroPoint> createState() => _HeroPointState();
}

class _HeroPointState extends State<_HeroPoint> {
  bool _hovered = false;
  @override
  Widget build(BuildContext context) {
    return MouseRegion(
      onEnter: (_) => setState(() => _hovered = true),
      onExit: (_) => setState(() => _hovered = false),
      child: AnimatedContainer(
        duration: AppStyle.motionFor(context),
        margin: const EdgeInsets.only(bottom: 10),
        padding: EdgeInsets.all(_hovered ? 10 : 0),
        transform: _hovered ? Matrix4.translationValues(6, 0, 0) : Matrix4.identity(),
        decoration: BoxDecoration(
          color: _hovered ? AppColors.ink700 : Colors.transparent,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: _hovered ? AppStyle.strokeHover : Colors.transparent),
        ),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('0${widget.number}', style: const TextStyle(color: AppColors.text, fontSize: 13, fontWeight: FontWeight.w700)),
          const SizedBox(width: 14),
          Expanded(child: Text(widget.text, style: TextStyle(color: _hovered ? Colors.white : AppColors.muted, fontSize: 14, height: 1.4))),
        ]),
      ),
    );
  }
}

class AuthLayout extends StatelessWidget {
  const AuthLayout({super.key, required this.hero, required this.child});
  final Widget hero;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width >= 900;
    return Scaffold(
      backgroundColor: Colors.transparent,
      body: SafeArea(
        child: wide
            ? Row(children: [
                SizedBox(width: 460, child: hero),
                Expanded(
                  child: Center(
                    child: SingleChildScrollView(
                      padding: const EdgeInsets.all(48),
                      child: ConstrainedBox(
                        constraints: const BoxConstraints(maxWidth: 460),
                        child: GlassCard(padding: const EdgeInsets.all(32), child: child),
                      ),
                    ),
                  ),
                ),
              ])
            : SingleChildScrollView(
                padding: const EdgeInsets.all(20),
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 460),
                  child: GlassCard(padding: const EdgeInsets.all(24), child: child),
                ),
              ),
      ),
    );
  }
}


class _SpinningStar extends StatefulWidget {
  const _SpinningStar({required this.size});
  final double size;
  @override
  State<_SpinningStar> createState() => _SpinningStarState();
}

class _SpinningStarState extends State<_SpinningStar> with SingleTickerProviderStateMixin {
  late final AnimationController _c;
  @override
  void initState() { super.initState(); _c = AnimationController(vsync: this, duration: const Duration(seconds: 40))..repeat(); }
  @override
  void dispose() { _c.dispose(); super.dispose(); }
  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(animation: _c, builder: (_, __) => Transform.rotate(
      angle: _c.value * 6.28318530718,
      child: Opacity(opacity: 0.12, child: Icon(Icons.auto_awesome, size: widget.size, color: Colors.white)),
    ));
  }
}
