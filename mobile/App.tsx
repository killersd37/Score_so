import React from 'react';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { store } from './src/store';
import LoginScreen from './src/screens/Login';
import RegisterScreen from './src/screens/Register';
import Dashboard from './src/screens/Dashboard';
import HistoryScreen from './src/screens/History';
import ProfileScreen from './src/screens/Profile';
import LoanSimulatorScreen from './src/screens/LoanSimulator';
import LoansScreen from './src/screens/Loans';

const Stack = createStackNavigator();

export default function App() {
    return (
        <Provider store={store}>
            <NavigationContainer>
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="Login" component={LoginScreen} />
                    <Stack.Screen name="Register" component={RegisterScreen} />
                    <Stack.Screen name="Dashboard" component={Dashboard} />
                    <Stack.Screen name="History" component={HistoryScreen} />
                    <Stack.Screen name="Profile" component={ProfileScreen} />
                    <Stack.Screen name="LoanSimulator" component={LoanSimulatorScreen} />
                    <Stack.Screen name="Loans" component={LoansScreen} />
                </Stack.Navigator>
            </NavigationContainer>
        </Provider>
    );
}