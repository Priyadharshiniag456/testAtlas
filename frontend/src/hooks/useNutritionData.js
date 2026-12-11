import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  extractErrorMessage,
  getAllFoods,
  getUserTracks,
  getUserTracksByDate,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  getEntryIsoDate,
  sumNutritionTotals,
  toIsoDateInput,
} from '../utils/nutrition';

export function useNutritionData() {
  const { user, isAuthenticated, syncUserFromBackendRecord } = useAuth();
  const [foods, setFoods] = useState([]);
  const [allTracks, setAllTracks] = useState([]);
  const [todayTracks, setTodayTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const todayIso = toIsoDateInput(new Date());

  const fetchAll = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const [foodsList, tracksList, todayList] = await Promise.all([
        getAllFoods(),
        getUserTracks(user.id),
        getUserTracksByDate(user.id, todayIso),
      ]);

      setFoods(foodsList);
      setAllTracks(tracksList);
      setTodayTracks(todayList);

      // Enrich user profile from populated userId if returned by mytrackDate
      const firstPopulated = todayList.find(
        (entry) => entry?.userId && typeof entry.userId === 'object'
      );
      if (firstPopulated?.userId) {
        syncUserFromBackendRecord(firstPopulated.userId);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load nutrition data.'));
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user?.id, todayIso, syncUserFromBackendRecord]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const foodsMap = useMemo(() => {
    const map = {};
    for (const f of foods) {
      if (f?._id) map[f._id] = f;
    }
    return map;
  }, [foods]);

  // If mytrackDate returns empty due to locale date format mismatch on the server,
  // also check createdAt-matched entries from allTracks for today's calendar day.
  const effectiveTodayTracks = useMemo(() => {
    if (todayTracks.length > 0) return todayTracks;
    return allTracks.filter((entry) => getEntryIsoDate(entry) === todayIso);
  }, [todayTracks, allTracks, todayIso]);

  const todayTotals = useMemo(
    () => sumNutritionTotals(effectiveTodayTracks, foodsMap),
    [effectiveTodayTracks, foodsMap]
  );

  return {
    foods,
    foodsMap,
    allTracks,
    todayTracks: effectiveTodayTracks,
    todayTotals,
    loading,
    error,
    refresh: fetchAll,
  };
}
