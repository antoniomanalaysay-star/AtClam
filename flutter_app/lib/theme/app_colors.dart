import 'package:flutter/material.dart';

import 'app_style.dart';

/// Dark monochrome theme inspired by ThisSystem.
class AppColors {
  AppColors._();

  static const ink900 = Color(0xFF050505); // bg
  static const ink800 = Color(0xFF0D0D0D); // panel
  static const ink700 = Color(0xFF141414); // panel2

  static const line = Color(0xFF262626);
  static const leaf = Color(0xFF3ECF9A); // Present/ok
  static const lime = Color(0xFFF2F2F2); // primary accent (light)
  static const forest = Color(0xFF1A1A1A); // dark button/bg
  static const gold = Color(0xFFF5C518); // Late/warning
  static const goldHi = Color(0xFFFFFFFF); // highlight

  static const text = Color(0xFFF2F2F2);
  static const muted = Color(0xFF8A8A8A);
  static const label = Color(0xFFCFCFCF);
  static const hint = Color(0xFF6A6A6A);
  static const danger = Color(0xFFFF5D6C);
  static const ok = Color(0xFF3ECF9A);
  static const warn = Color(0xFFF2B84B);

  static Color alpha(int rgb, double a) =>
      Color(0xFF000000 | rgb).withAlpha((a * 255).round());
}

ThemeData buildAppTheme() {
  final scheme = ColorScheme.fromSeed(
    seedColor: Colors.white,
    brightness: Brightness.dark,
  ).copyWith(
    primary: Colors.white,
    onPrimary: const Color(0xFF0A0A0A),
    secondary: const Color(0xFFD6D6D6),
    onSecondary: const Color(0xFF0A0A0A),
    surface: AppColors.ink800,
    onSurface: AppColors.text,
    error: AppColors.danger,
    onError: Colors.white,
  );

  OutlineInputBorder border(Color color, [double width = 1]) => OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppStyle.radiusSmall),
        borderSide: BorderSide(color: color, width: width),
      );

  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: Colors.transparent,
    canvasColor: AppColors.ink800,
    splashColor: AppColors.alpha(0xFFFFFF, 0.08),
    highlightColor: AppColors.alpha(0xFFFFFF, 0.04),
    appBarTheme: const AppBarTheme(
      backgroundColor: Colors.transparent,
      surfaceTintColor: Colors.transparent,
      foregroundColor: AppColors.text,
      elevation: 0,
      scrolledUnderElevation: 0,
      centerTitle: false,
      titleTextStyle: TextStyle(
        color: AppColors.text,
        fontSize: 18,
        fontWeight: FontWeight.w600,
      ),
      iconTheme: IconThemeData(color: AppColors.muted),
    ),
    textTheme: const TextTheme(
      bodyLarge: TextStyle(color: AppColors.text),
      bodyMedium: TextStyle(color: AppColors.text),
      bodySmall: TextStyle(color: AppColors.muted),
      titleLarge: TextStyle(color: AppColors.text, fontWeight: FontWeight.w700),
      titleMedium: TextStyle(color: AppColors.text, fontWeight: FontWeight.w600),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: const Color(0xFF101010),
      labelStyle: const TextStyle(color: AppColors.muted),
      floatingLabelStyle: const TextStyle(color: AppColors.text),
      hintStyle: const TextStyle(color: AppColors.hint),
      prefixStyle: const TextStyle(color: AppColors.muted),
      border: border(AppColors.line),
      enabledBorder: border(AppColors.line),
      focusedBorder: border(Colors.white, 1.2),
      errorBorder: border(AppColors.danger),
      focusedErrorBorder: border(AppColors.danger, 1.2),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: const Color(0xFFF4F4F4),
        foregroundColor: const Color(0xFF0A0A0A),
        disabledBackgroundColor: AppColors.alpha(0xFFFFFF, 0.35),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppStyle.radiusSmall),
        ),
        padding: const EdgeInsets.symmetric(horizontal: 16),
        textStyle: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: AppColors.text,
        side: const BorderSide(color: AppColors.line, width: 1),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppStyle.radiusSmall),
        ),
        padding: const EdgeInsets.symmetric(horizontal: 14),
        textStyle: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
      ),
    ),
    textButtonTheme: TextButtonThemeData(
      style: TextButton.styleFrom(
        foregroundColor: AppColors.text,
        textStyle: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
      ),
    ),
    iconButtonTheme: IconButtonThemeData(
      style: IconButton.styleFrom(
        foregroundColor: AppColors.muted,
        hoverColor: AppColors.alpha(0xFFFFFF, 0.08),
      ),
    ),
    dialogTheme: DialogThemeData(
      backgroundColor: AppColors.ink800,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppStyle.radius),
        side: const BorderSide(color: AppColors.line, width: 1),
      ),
      titleTextStyle: const TextStyle(
        color: AppColors.text,
        fontSize: 20,
        fontWeight: FontWeight.w700,
      ),
      contentTextStyle: const TextStyle(color: AppColors.muted, fontSize: 14),
    ),
    bottomSheetTheme: const BottomSheetThemeData(
      backgroundColor: AppColors.ink800,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(AppStyle.radius)),
        side: BorderSide(color: AppColors.line, width: 1),
      ),
    ),
    cardTheme: CardThemeData(
      color: AppColors.ink800,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppStyle.radius),
        side: const BorderSide(color: AppColors.line, width: 1),
      ),
    ),
    chipTheme: ChipThemeData(
      backgroundColor: AppColors.ink700,
      labelStyle: const TextStyle(color: AppColors.text),
      side: const BorderSide(color: AppColors.line, width: 1),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
    ),
    dividerTheme: const DividerThemeData(
      color: AppColors.line,
      thickness: 1,
      space: 1,
    ),
    snackBarTheme: SnackBarThemeData(
      backgroundColor: AppColors.ink700,
      contentTextStyle: const TextStyle(color: AppColors.text, fontSize: 13),
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppStyle.radiusSmall),
        side: const BorderSide(color: AppColors.line, width: 1),
      ),
    ),
    progressIndicatorTheme: const ProgressIndicatorThemeData(
      color: Colors.white,
      linearTrackColor: Color(0x33262626),
    ),
    textSelectionTheme: const TextSelectionThemeData(
      cursorColor: Colors.white,
      selectionColor: Color(0x55FFFFFF),
      selectionHandleColor: Colors.white,
    ),
  );
}
