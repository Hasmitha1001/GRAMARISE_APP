import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, ActivityIndicator, Image, Alert, TextInput, Modal, RefreshControl } from 'react-native';
import { supabase } from '../lib/supabase';
import { 
  CloudSun, 
  Users, 
  Bell, 
  ShoppingBag, 
  Camera, 
  Database, 
  FileText, 
  HeartPulse, 
  BookOpen, 
  ShieldAlert, 
  CalendarIcon,
  IndianRupee,
  Trophy,
  User,
  X,
  Check
} from 'lucide-react-native';

export default function DashboardScreen({ navigation }: any) {
  const [userName, setUserName] = useState('Farmer');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [farmerProfile, setFarmerProfile] = useState<any | null>(null);
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardStats, setDashboardStats] = useState({
    activeCrops: 0,
    totalProfit: 0,
    rewardPoints: 0,
    marketplaceItems: 0
  });

  const loadUserProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Fetch Profile Data
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
          
        if (profileData) {
          setFarmerProfile(profileData);
          setUserName(profileData.full_name || 'Farmer');
          setAvatarUrl(profileData.avatar_url || null);
        }

        // Fetch Metrics
        const todayString = new Date().toISOString().split('T')[0];
        
        const { count: cropCount } = await supabase
          .from('farm_calendar')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .gte('activity_date', todayString);

        const { count: marketCount } = await supabase
          .from('marketplace')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        const { data: expenses } = await supabase
          .from('crop_expenses')
          .select('*')
          .eq('user_id', user.id);
        
        let totalProfit = 0;
        if (expenses) {
          totalProfit = expenses.reduce((sum, item) => {
            const cost = Number(item.seeds_cost || 0) + Number(item.fertilizer_cost || 0) + Number(item.machinery_cost || 0) + Number(item.other_cost || 0);
            return sum + (Number(item.earnings || 0) - cost);
          }, 0);
        }

        setDashboardStats({
          activeCrops: cropCount || 0,
          totalProfit: totalProfit,
          rewardPoints: Math.floor(totalProfit / 10),
          marketplaceItems: marketCount || 0
        });
      }
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      setLoadingMetrics(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadUserProfile();
    const unsubscribe = navigation.addListener('focus', () => {
      loadUserProfile();
    });
    return unsubscribe;
  }, [navigation]);

  const onRefresh = () => {
    setRefreshing(true);
    loadUserProfile();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f9fafb' }}>
      {/* Top Navigation Bar */}
      <View className="px-6 py-4 flex-row justify-between items-center bg-white shadow-sm pb-4 pt-12 border-b border-gray-100">
        <TouchableOpacity 
          onPress={() => navigation.navigate('Profile')}
          className="flex-row items-center active:opacity-70"
        >
          {avatarUrl ? (
            <Image 
              source={{ uri: avatarUrl }} 
              style={{ width: 40, height: 40, borderRadius: 20, marginRight: 12, borderWidth: 1.5, borderColor: '#16a34a' }} 
            />
          ) : (
            <View className="w-10 h-10 bg-green-100 rounded-full items-center justify-center mr-3">
              <User color="#16a34a" size={20} />
            </View>
          )}
          <View>
            <Text className="text-xs text-gray-500 font-medium">Welcome back,</Text>
            <Text className="text-lg font-bold text-dark">Hi, {userName.split(' ')[0]} 🌾</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity className="p-2 bg-gray-50 rounded-full">
          <Bell color="#4b5563" size={20} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={{ flex: 1 }} 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#16a34a']} />}
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 }}
      >
        {/* Weather Card */}
        <TouchableOpacity 
          onPress={() => navigation.navigate('Weather')}
          className="p-5 rounded-3xl mb-6 shadow-sm bg-emerald-600"
        >
          <View className="flex-row justify-between items-start">
            <View>
              <Text className="text-white/80 font-medium mb-1">Current Weather</Text>
              <Text className="text-3xl font-bold text-white mb-2">28°C</Text>
              <Text className="text-white font-medium">{farmerProfile?.village || 'Chennai'}, TN</Text>
            </View>
            <CloudSun color="white" size={48} strokeWidth={1.5} />
          </View>
        </TouchableOpacity>

        {/* ── Farmer Profile Section (Matched to Image) ── */}
        <View className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm mb-6">
          
          {/* Header Row */}
          <View className="flex-row items-center justify-between mb-5">
            <View className="flex-row items-center flex-1">
              {avatarUrl ? (
                <Image 
                  source={{ uri: avatarUrl }} 
                  style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 2, borderColor: '#16a34a' }} 
                />
              ) : (
                <View className="w-12 h-12 bg-green-50 rounded-full items-center justify-center">
                  <User color="#16a34a" size={24} />
                </View>
              )}
              <View className="ml-3 flex-1">
                <Text className="text-xl font-bold text-dark">{userName}</Text>
                <Text className="text-xs text-gray-400 font-semibold mt-0.5">
                  Mobile: {farmerProfile?.mobile_number ? `+91 ${farmerProfile.mobile_number}` : 'Not Set'}
                </Text>
              </View>
            </View>

            <View className="items-end">
              <TouchableOpacity
                onPress={() => navigation.navigate('Profile')}
                className="bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 mb-2"
              >
                <Text className="text-[11px] text-emerald-700 font-extrabold">Edit Profile ➔</Text>
              </TouchableOpacity>
              <View className="bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                <Text className="text-[9px] text-emerald-700 font-black uppercase">
                  {farmerProfile?.preferred_language || 'ENGLISH'}
                </Text>
              </View>
            </View>
          </View>

          {/* Location row - Divided Style */}
          <View className="bg-gray-50 rounded-2xl border border-gray-100 flex-row overflow-hidden">
            <View style={{ flex: 1, padding: 12 }}>
              <Text className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Village</Text>
              <Text className="text-sm font-semibold text-gray-700 mt-1" numberOfLines={1}>
                {farmerProfile?.village || 'Not Set'}
              </Text>
            </View>
            
            <View style={{ width: 1, backgroundColor: '#e5e7eb', marginVertical: 12 }} />

            <View style={{ flex: 1, padding: 12 }}>
              <Text className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">District</Text>
              <Text className="text-sm font-semibold text-gray-700 mt-1" numberOfLines={1}>
                {farmerProfile?.district || 'Not Set'}
              </Text>
            </View>

            <View style={{ width: 1, backgroundColor: '#e5e7eb', marginVertical: 12 }} />

            <View style={{ flex: 1, padding: 12 }}>
              <Text className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">State</Text>
              <Text className="text-sm font-semibold text-gray-700 mt-1" numberOfLines={1}>
                {farmerProfile?.state || 'Not Set'}
              </Text>
            </View>
          </View>
        </View>

        {/* XP & Stats Section */}
        <View className="flex-row mb-6" style={{ gap: 12 }}>
          <View className="flex-1 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex-row items-center">
            <Trophy color="#ca8a04" size={20} />
            <View className="ml-2">
              <Text className="text-[10px] text-gray-400 font-bold uppercase">XP Points</Text>
              <Text className="text-lg font-bold text-yellow-700">{dashboardStats.rewardPoints}</Text>
            </View>
          </View>
          <View className="flex-1 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex-row items-center">
            <IndianRupee color="#059669" size={20} />
            <View className="ml-2">
              <Text className="text-[10px] text-gray-400 font-bold uppercase">Net Profit</Text>
              <Text className="text-lg font-bold text-emerald-600">{dashboardStats.totalProfit}</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions Grid */}
        <Text className="text-lg font-bold text-dark mb-4">Farm Services</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          
          <GridItem title="Diseases and Solutions" icon={<Camera color="#16a34a" />} onPress={() => navigation.navigate('CropScanner')} color="#f0fdf4" />
          <GridItem title="Crop Matcher" icon={<Database color="#2563eb" />} onPress={() => navigation.navigate('SoilIntel')} color="#eff6ff" />
          <GridItem title={`Market Place`} icon={<ShoppingBag color="#ca8a04" />} onPress={() => navigation.navigate('Marketplace')} color="#fffbeb" />
          <GridItem title="Community" icon={<Users color="#ea580c" />} onPress={() => navigation.navigate('Community')} color="#fff7ed" />
          <GridItem title="Learning" icon={<BookOpen color="#9333ea" />} onPress={() => navigation.navigate('Learning')} color="#f3e8ff" />
          <GridItem title="Schemes" icon={<FileText color="#4f46e5" />} onPress={() => navigation.navigate('Schemes')} color="#eef2ff" />
          <GridItem title="Emergency" icon={<HeartPulse color="#dc2626" />} onPress={() => navigation.navigate('Emergency')} color="#fef2f2" />
          <GridItem title="Expenses" icon={<IndianRupee color="#059669" />} onPress={() => navigation.navigate('CropExpense')} color="#f0fdf4" />
          <GridItem title="Livestock Care" icon={<ShieldAlert color="#b45309" />} onPress={() => navigation.navigate('LivestockCare')} color="#fef3c7" />
          <GridItem title="Farm Calender" icon={<ShieldAlert color="#b45309" />} onPress={() => navigation.navigate('FarmCalendar')} color="#fef3c7" />


        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Reusable Action Grid Component
function GridItem({ title, icon, onPress, color }: any) {
  return (
    <TouchableOpacity 
      onPress={onPress}
      className="bg-white p-4 rounded-3xl items-center justify-center shadow-sm border border-gray-50"
      style={{ width: '48%', height: 110, marginBottom: 16 }}
    >
      <View className="w-12 h-12 rounded-2xl items-center justify-center mb-2" style={{ backgroundColor: color }}>
        {icon}
      </View>
      <Text className="font-bold text-gray-700 text-center text-[11px]">{title}</Text>
    </TouchableOpacity>
  );
}