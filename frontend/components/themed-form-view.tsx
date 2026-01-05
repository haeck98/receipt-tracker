import { PropsWithChildren } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";


export interface ThemedFormViewProps extends PropsWithChildren {
}

export function ThemedFormView({
  children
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
           contentContainerStyle={{ flexGrow: 1 }}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </>
}

