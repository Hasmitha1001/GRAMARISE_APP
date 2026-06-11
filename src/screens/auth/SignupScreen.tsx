import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { supabase } from '../../lib/supabase';
import { User, Phone, Lock, MapPin, Globe, ChevronLeft } from 'lucide-react-native';

export default function SignupScreen({ navigation }: any) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    mobileNumber: '',
    password: '',
    village: '',
    district: '',
    state: '',
    language: '',
    email: '', // required by default supabase auth
  });

  const handleChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  // Strong password regex requirement
  const validatePassword = (password: string) => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
    return passwordRegex.test(password);
  };

  async function signUp() {
    // 1. Basic empty field check
    if (
      !formData.email.trim() || 
      !formData.password || 
      !formData.fullName.trim() || 
      !formData.mobileNumber.trim()
    ) {
      Alert.alert('Validation Error', 'Please fill out all mandatory fields (Email, Name, Mobile, and Password).');
      return;
    }

    // 2. Strong Password Enforcement
    if (!validatePassword(formData.password)) {
      Alert.alert(
        'Weak Password',
        'Your password must be at least 8 characters long, contain at least 1 uppercase letter, 1 number, and 1 special character (@$!%*?&#).'
      );
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email: formData.email.trim(),
      password: formData.password,
      options: {
        data: {
          full_name: formData.fullName.trim(),
          mobile_number: formData.mobileNumber.trim(),
          village: formData.village.trim(),
          district: formData.district.trim(),
          state: formData.state.trim(),
          preferred_language: formData.language.trim(),
        },
      },
    });

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      Alert.alert('Success', 'Account created! Please check your email to verify.');
      navigation.navigate('Login');
    }
    setLoading(false);
  }

  return (
    <View className="flex-1 bg-light">
      <View className="pt-14 pb-4 px-6 bg-white shadow-sm flex-row items-center">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 -ml-2">
          <ChevronLeft color="#1f2937" size={24} />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-dark ml-2">Create Account</Text>
      </View>

      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
          
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Email Address</Text>
            <View className="flex-row items-center border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
              <User color="#9ca3af" size={20} />
              <TextInput
                className="flex-1 ml-3 text-base text-dark"
                placeholder="Enter your email"
                placeholderTextColor="#9ca3af"
                value={formData.email}
                onChangeText={(text) => handleChange('email', text)}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Full Name</Text>
            <View className="flex-row items-center border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
              <User color="#9ca3af" size={20} />
              <TextInput
                className="flex-1 ml-3 text-base text-dark"
                placeholder="Enter your full name"
                placeholderTextColor="#9ca3af"
                value={formData.fullName}
                onChangeText={(text) => handleChange('fullName', text)}
              />
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Mobile Number</Text>
            <View className="flex-row items-center border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
              <Phone color="#9ca3af" size={20} />
              <TextInput
                className="flex-1 ml-3 text-base text-dark"
                placeholder="Enter mobile number"
                placeholderTextColor="#9ca3af"
                value={formData.mobileNumber}
                onChangeText={(text) => handleChange('mobileNumber', text)}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Village</Text>
            <View className="flex-row items-center border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
              <MapPin color="#9ca3af" size={20} />
              <TextInput
                className="flex-1 ml-3 text-base text-dark"
                placeholder="Enter your village"
                placeholderTextColor="#9ca3af"
                value={formData.village}
                onChangeText={(text) => handleChange('village', text)}
              />
            </View>
          </View>

          <View className="mb-4 flex-row justify-between space-x-2">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-medium text-gray-700 mb-2">District</Text>
              <View className="border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
                <TextInput
                  className="text-base text-dark"
                  placeholder="District"
                  placeholderTextColor="#9ca3af"
                  value={formData.district}
                  onChangeText={(text) => handleChange('district', text)}
                />
              </View>
            </View>
            <View className="flex-1">
              <Text className="text-sm font-medium text-gray-700 mb-2">State</Text>
              <View className="border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
                <TextInput
                  className="text-base text-dark"
                  placeholder="State"
                  placeholderTextColor="#9ca3af"
                  value={formData.state}
                  onChangeText={(text) => handleChange('state', text)}
                />
              </View>
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">Preferred Language</Text>
            <View className="flex-row items-center border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
              <Globe color="#9ca3af" size={20} />
              <TextInput
                className="flex-1 ml-3 text-base text-dark"
                placeholder="e.g., English, Hindi, Tamil"
                placeholderTextColor="#9ca3af"
                value={formData.language}
                onChangeText={(text) => handleChange('language', text)}
              />
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-2">Password</Text>
            <View className="flex-row items-center border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
              <Lock color="#9ca3af" size={20} />
              <TextInput
                className="flex-1 ml-3 text-base text-dark"
                placeholder="Create a strong password"
                placeholderTextColor="#9ca3af"
                value={formData.password}
                onChangeText={(text) => handleChange('password', text)}
                secureTextEntry
              />
            </View>
            <Text className="text-xs text-gray-500 mt-1">Min 8 chars, 1 uppercase, 1 number, 1 special character.</Text>
          </View>

          <TouchableOpacity
            className="bg-primary py-4 rounded-xl items-center flex-row justify-center shadow-sm mb-6"
            onPress={signUp}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-bold text-lg">Create Account</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}