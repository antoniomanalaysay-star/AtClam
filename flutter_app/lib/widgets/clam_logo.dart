import 'package:flutter/material.dart';

/// Simple monochrome logo mark matching ThisSystem style.
class ClamLogo extends StatelessWidget {
  const ClamLogo({super.key, this.size = 40});
  final double size;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: const Color(0xFF141414),
        borderRadius: BorderRadius.circular(size * 0.28),
        border: Border.all(color: const Color(0xFF333333)),
      ),
      alignment: Alignment.center,
      child: Text(
        'A',
        style: TextStyle(
          color: Colors.white,
          fontSize: size * 0.48,
          fontWeight: FontWeight.w700,
          height: 1,
        ),
      ),
    );
  }
}
