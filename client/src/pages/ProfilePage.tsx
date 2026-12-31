/**
 * @module pages/ProfilePage
 * @description User profile view displaying bio, faculty, activity stats, and inline editor.
 */
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { fetchUserProfileApi, updateMyProfileApi } from '../api/profileApi';
import type { RootState } from '../global/Redux-Store/Store';
import type { UserProfileResponse } from '../types/notification';
import SEO from '../components/SEO';

const ProfilePage = () => {
  const { id } = useParams();
  const { userData } = useSelector((state: RootState) => state.uniSportX);
  const targetId = id || userData?._id || '';
  const isOwnProfile = Boolean(userData?._id && targetId === userData._id);

  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [bio, setBio] = useState('');
  const [faculty, setFaculty] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!targetId) return;
    fetchUserProfileApi(targetId).then((data) => {
      setProfile(data);
      setBio(data.user.bio || '');
      setFaculty(data.user.faculty || '');
    });
  }, [targetId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateMyProfileApi({ bio, faculty });
      toast.success('Profile updated');
      if (profile) {
        setProfile({ ...profile, user: { ...profile.user, bio, faculty } });
      }
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (!profile) {
    return <div className="p-8 text-center text-gray-500">Loading profile...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <SEO title={`${profile.user.username} Profile`} description="UniSportX athlete profile" />
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{profile.user.username}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{profile.user.faculty || 'University Athlete'}</p>
          <p className="mt-2 text-gray-700 dark:text-gray-300">{profile.user.bio || 'No bio added yet.'}</p>
        </div>

        <div className="flex gap-6 text-sm text-gray-600 dark:text-gray-300">
          <span><strong>{profile.stats.postCount}</strong> Posts</span>
          <span><strong>{profile.stats.videoCount}</strong> Videos</span>
        </div>

        {isOwnProfile && (
          <form onSubmit={handleSave} className="space-y-4 border-t pt-4 dark:border-gray-700">
            <div>
              <label htmlFor="profile-faculty" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Faculty</label>
              <input
                id="profile-faculty"
                type="text"
                value={faculty}
                onChange={(e) => setFaculty(e.target.value)}
                maxLength={100}
                className="mt-1 w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="profile-bio" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Bio</label>
              <textarea
                id="profile-bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={300}
                rows={3}
                className="mt-1 w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
