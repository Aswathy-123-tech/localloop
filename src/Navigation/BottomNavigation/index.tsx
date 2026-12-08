import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { CustomerHome } from "../../Screens/Customer"
import { ConfirmBooking } from "../../Screens/Customer/ConfirmBooking"
import { CustomerProfile } from "../../Screens/Customer/CustomerProfile"
import Icon from "react-native-vector-icons/Feather"

export const BottomNavigation = () => {
    const Tab = createBottomTabNavigator()
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarIcon: ({ color, size }) => {
                    const icon = route.name === 'Home' ? 'home' : route.name === 'Booking' ? 'calendar' : 'user'
                    return <Icon name={icon} size={size} color={color} />
                },
                tabBarActiveTintColor: '#22C55E',
                tabBarInactiveTintColor: '#9CA3AF',
            })}
        >
            <Tab.Screen name="Home" component={CustomerHome} />
            <Tab.Screen name="Booking" component={ConfirmBooking} />
            <Tab.Screen name="Profile" component={CustomerProfile} />
        </Tab.Navigator>
    )
}