import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout, spacing } from '../../theme';

interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  safeArea?: boolean;
  horizontalPadding?: boolean;
  backgroundColor?: string;
  contentContainerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  scrollViewProps?: Omit<ScrollViewProps, 'contentContainerStyle' | 'style'>;
}

export function ScreenContainer({
  children,
  scrollable = false,
  safeArea = true,
  horizontalPadding = true,
  backgroundColor = colors.background,
  contentContainerStyle,
  style,
  scrollViewProps,
}: ScreenContainerProps) {
  const contentStyle = [
    styles.content,
    horizontalPadding && styles.horizontalPadding,
    contentContainerStyle,
  ];

  const content = scrollable ? (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={contentStyle}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      {...scrollViewProps}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, horizontalPadding && styles.horizontalPadding, contentContainerStyle]}>
      {children}
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor }, style]}
      edges={safeArea ? ['top', 'left', 'right'] : []}
    >
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  horizontalPadding: {
    paddingHorizontal: layout.screenHorizontalPadding || spacing.base,
  },
});
