import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { BottomNavigation } from "../BottomNavigation"
import { AddAddress } from "../../Screens/Customer/AddAddress"
import { Services } from "../../Screens/Customer/Services"
import { BookingSummary } from "../../Screens/Customer/Confirm"
import { ConfirmBooking } from "../../Screens/Customer/ConfirmBooking"
import { ProviderHome } from "../../Screens/Provider/ProviderHome"
import { ViewDetails } from "../../Screens/Provider/ProviderHome/ViewDetails"
import { ProviderBookingDetails } from "../../Screens/Provider/ProviderHome/ViewBooking"
import { doc, getDoc, getFirestore } from "@react-native-firebase/firestore"
import { getAuth } from "@react-native-firebase/auth"
import { useEffect, useState } from "react"
import { View, Text } from "react-native"
import { profile } from "../../Screens/Provider/Profile"
import ViewDetailCustomer from "../../Screens/Customer/ViewDetails"
import { CustomerProfile } from "../../Screens/Customer/CustomerProfile"

export const CustomerNavigation = () => {
  const Stack = createNativeStackNavigator()
  const [role, setRole] = useState('')
  const [loading, setLoading] = useState(true)
  const [hasProviderDetails, setHasProviderDetails] = useState(false)

  useEffect(() => {
    console.log(role,'roole');
    
    const init = async () => {
      try {
        const db = getFirestore()
        const user = getAuth().currentUser
        if (!user) return

        const userSnap = await getDoc(doc(db, 'Users', user.uid))
        if (!userSnap.exists()) return

        const userRole = userSnap.data().role
        setRole(userRole)

        if (userRole === 'Provider') {
          const detailsSnap = await getDoc(doc(db, 'Users', user.uid, 'providerdetails', 'details'))
          setHasProviderDetails(detailsSnap.exists())
        }
      } catch (err) {
        console.log(err)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [])

  if (loading || !role)
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Loading...</Text>
      </View>
    )

  if (role === 'Customer') {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen options={{ gestureEnabled: false }} name="Main" component={BottomNavigation} />
        <Stack.Screen name="AddAddress" component={AddAddress} />
        <Stack.Screen name="Services" component={Services} />
        <Stack.Screen name="BookingSummary" component={BookingSummary} />
        <Stack.Screen name="ConfirmBooking" component={ConfirmBooking} />
        <Stack.Screen name="ViewDetailCustomer" component={ViewDetailCustomer} />
        <Stack.Screen name="CustomerProfile" component={CustomerProfile} />
      </Stack.Navigator>
    )
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {hasProviderDetails ? (
        <>
          <Stack.Screen options={{ gestureEnabled: false }} name="ProviderHome" component={ProviderHome} />
          <Stack.Screen name="Profile" component={profile} />
        </>
      ) : (
        <>
          <Stack.Screen options={{ gestureEnabled: false }} name="Profile" component={profile} />
          <Stack.Screen name="ProviderHome" component={ProviderHome} />
        </>
      )}
      <Stack.Screen name="ViewDetails" component={ViewDetails} />
      <Stack.Screen name="ProviderBookingDetails" component={ProviderBookingDetails} />
    </Stack.Navigator>
  )
}
