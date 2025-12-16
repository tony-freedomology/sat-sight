import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Moon, Sun, Monitor, Shield, CreditCard, LogOut, Save } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuthStore, useSettingsStore } from '@satsight/shared';
import { useSignOut } from '../hooks/useAuth';
import { useUpdateProfile } from '../hooks/useData';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function Settings() {
  const { profile, user } = useAuthStore();
  const { theme, setTheme, currency, setCurrency } = useSettingsStore();
  const signOut = useSignOut();
  const updateProfile = useUpdateProfile();

  const [displayName, setDisplayName] = useState(profile?.display_name || '');
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const memberSince = user?.created_at
    ? new Date(user.created_at).getFullYear()
    : new Date().getFullYear();

  const handleSaveProfile = async () => {
    await updateProfile.mutateAsync({ display_name: displayName });
    setIsEditingProfile(false);
  };

  const handleCurrencyChange = async (newCurrency: 'sats' | 'usd') => {
    setCurrency(newCurrency);
    // Also persist to database if profile exists
    if (profile) {
      await updateProfile.mutateAsync({ preferred_currency: newCurrency });
    }
  };

  const handleThemeChange = async (newTheme: 'dark' | 'light' | 'system') => {
    setTheme(newTheme);
    // Also persist to database if profile exists
    if (profile) {
      await updateProfile.mutateAsync({ theme: newTheme });
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-3xl"
    >
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-dark-400 mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Your personal information</CardDescription>
          </CardHeader>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-bitcoin-400 to-bitcoin-600 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {(displayName || profile?.display_name || user?.email)?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
            <div className="flex-1">
              {isEditingProfile ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    className="max-w-xs"
                  />
                  <Button
                    size="sm"
                    onClick={handleSaveProfile}
                    isLoading={updateProfile.isPending}
                    leftIcon={<Save className="w-4 h-4" />}
                  >
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setIsEditingProfile(false);
                      setDisplayName(profile?.display_name || '');
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <>
                  <h3 className="text-lg font-semibold text-white">
                    {profile?.display_name || user?.email || 'User'}
                  </h3>
                  <p className="text-dark-400">Member since {memberSince}</p>
                </>
              )}
            </div>
            {!isEditingProfile && (
              <Button
                variant="secondary"
                leftIcon={<User className="w-4 h-4" />}
                onClick={() => setIsEditingProfile(true)}
              >
                Edit Profile
              </Button>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Appearance */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Customize how SatSight looks</CardDescription>
          </CardHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-white mb-3">Theme</p>
              <div className="flex gap-2">
                {[
                  { value: 'dark', icon: Moon, label: 'Dark' },
                  { value: 'light', icon: Sun, label: 'Light' },
                  { value: 'system', icon: Monitor, label: 'System' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleThemeChange(option.value as 'dark' | 'light' | 'system')}
                    className={`
                      flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all
                      ${theme === option.value
                        ? 'bg-bitcoin-500/10 border-bitcoin-500 text-bitcoin-500'
                        : 'bg-dark-800 border-dark-700 text-dark-300 hover:border-dark-600'
                      }
                    `}
                  >
                    <option.icon className="w-4 h-4" />
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-white mb-3">Default Currency Display</p>
              <div className="flex gap-2">
                {[
                  { value: 'sats', label: '₿ Satoshis' },
                  { value: 'usd', label: '$ USD' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleCurrencyChange(option.value as 'sats' | 'usd')}
                    className={`
                      px-4 py-2.5 rounded-xl border transition-all
                      ${currency === option.value
                        ? 'bg-bitcoin-500/10 border-bitcoin-500 text-bitcoin-500'
                        : 'bg-dark-800 border-dark-700 text-dark-300 hover:border-dark-600'
                      }
                    `}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Notifications */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>Configure how you receive updates</CardDescription>
          </CardHeader>
          <div className="space-y-4">
            {[
              { label: 'Large transactions', description: 'Get notified for transactions over 100K sats', defaultChecked: true },
              { label: 'Budget alerts', description: "When you're close to exceeding a budget", defaultChecked: false },
              { label: 'Weekly summary', description: 'Receive a weekly spending report', defaultChecked: false },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium text-white">{item.label}</p>
                  <p className="text-sm text-dark-400">{item.description}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked={item.defaultChecked} />
                  <div className="w-11 h-6 bg-dark-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-bitcoin-500"></div>
                </label>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Security */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Security</CardTitle>
            <CardDescription>Keep your account safe</CardDescription>
          </CardHeader>
          <div className="space-y-3">
            <Button variant="secondary" className="w-full justify-start" leftIcon={<Shield className="w-4 h-4" />}>
              Change Password
            </Button>
            <Button variant="secondary" className="w-full justify-start" leftIcon={<Shield className="w-4 h-4" />}>
              Enable Two-Factor Authentication
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* Subscription */}
      <motion.div variants={itemVariants}>
        <Card variant="glow">
          <CardHeader>
            <CardTitle>Subscription</CardTitle>
            <CardDescription>Manage your plan</CardDescription>
          </CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold text-white">Free Plan</p>
              <p className="text-dark-400">Connect up to 2 accounts</p>
            </div>
            <Button leftIcon={<CreditCard className="w-4 h-4" />}>
              Upgrade to Premium
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* Danger zone */}
      <motion.div variants={itemVariants}>
        <Card className="border-red-500/20">
          <CardHeader>
            <CardTitle className="text-red-400">Danger Zone</CardTitle>
            <CardDescription>Irreversible actions</CardDescription>
          </CardHeader>
          <div className="flex gap-3">
            <Button
              variant="danger"
              leftIcon={<LogOut className="w-4 h-4" />}
              onClick={signOut}
            >
              Sign Out
            </Button>
            <Button variant="danger">
              Delete Account
            </Button>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}

