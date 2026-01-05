import { useThemeColor } from "@/hooks/use-theme-color";
import { PropsWithChildren } from "react";
import { GestureResponderEvent, Pressable, StyleSheet, TouchableOpacity } from "react-native";
import { ThemedText } from "./themed-text";
import { IconSymbol, IconSymbolName } from "./ui/icon-symbol";

export interface ThemedButtonProps {
  icon?: IconSymbolName,
  title?: string,
  type?: "default" | "primary",
  onPress?: (event: GestureResponderEvent) => void,
}

export function ThemedButton({
  icon,
  type,
  title,
  onPress,
}: ThemedButtonProps) {
  const bgColor = useThemeColor(type === "primary" ? "primary" : "backgroundButton")
  const textColor = useThemeColor(type === "primary" ? "primaryText" : "text")

  return <>
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.container,
        icon ? styles.containerWithIcon : {},
        {
          backgroundColor: bgColor,
        }
      ]}
    >
      {icon ?
        <IconSymbol
          style={styles.icon}
          name={icon}
          color={textColor}
        />
        : undefined}

      <ThemedText
        style={{
          color: textColor,
        }}
      >
        {title}
      </ThemedText>
    </TouchableOpacity>
  </>
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    height: 32,
    justifyContent: "flex-start",
    alignItems: "center",
    borderRadius: 16,
    flexDirection: "row",
    gap: 10,
  },

  containerWithIcon: {
    paddingLeft: 32,
  },

  icon: {
    position: "absolute",
    left: 4,
    top: 4,
    fontSize: 24,
  },
})
