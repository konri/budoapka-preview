import { Stack } from 'expo-router'
import React from 'react'
import { View } from 'react-native'

const Layout = () => {
  return (
    <View className="h-full">
      <Stack>
        <Stack.Screen
          name="settings/editProfile/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="settings/changePassword/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="settings/voucher/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="settings/subscription/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="settings/language/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="settings/contactUs/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="settings/about/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="settings/deleteAccount/index"
          options={{
            headerShown: false,
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="settings/logoutAccount/index"
          options={{
            headerShown: false,
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="settings/index"
          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="notifications/PROJECTS/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="notifications/JOURNAL/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="notifications/DOCS/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="notifications/SHOPPING_LIST/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="notifications/TASKS/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="notifications/list/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="subscription/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="subscription/enterpriseForm"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="subscription/contactCompany/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="subscription/confirmation/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="subscription/expired/index"
          options={{
            headerShown: false,
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="successModal/index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="cancel/index"
          options={{
            headerShown: false,
          }}
        />
      </Stack>
    </View>
  )
}

export default Layout
