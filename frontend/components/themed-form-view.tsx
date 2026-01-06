import { PropsWithChildren } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";


export interface ThemedFormViewProps extends PropsWithChildren {
  containerStyle: ViewStyle
}

export function ThemedFormView({
  children,
  containerStyle,
}: ThemedFormViewProps) {
  return <>
    <SafeAreaView
      style={{flex: 1}}
    >
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === "android" ? "height" : "padding"}
      >
        <ScrollView
           contentContainerStyle={[
            {flexGrow: 1},
            containerStyle,
          ]}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </>
}

