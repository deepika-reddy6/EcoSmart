/**
 * Route Optimization Service
 * Implements a modular Nearest Neighbor heuristic algorithm based on Haversine distance.
 * 
 * Mathematical Formulation:
 * ------------------------
 * Haversine Formula calculates great-circle distance between two latitude/longitude points on a sphere:
 * a = sin²(Δlat/2) + cos(lat1) * cos(lat2) * sin²(Δlng/2)
 * c = 2 * atan2(√a, √(1−a))
 * d = R * c  (where R = 6371 km)
 * 
 * Limitations:
 * ------------
 * Uses straight-line Haversine distance rather than actual road topology or traffic conditions.
 * Ideal baseline heuristic that can be swapped for OSRM, OR-Tools, or Google Routes API.
 */

class RouteOptimizationService {
  /**
   * Calculates straight-line Haversine distance between two geographical points in kilometers
   */
  calculateHaversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth radius in kilometers
    const dLat = this._toRadians(lat2 - lat1);
    const dLon = this._toRadians(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this._toRadians(lat1)) *
        Math.cos(this._toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Optimizes bin pickup sequence using a greedy Nearest Neighbor heuristic
   * 
   * @param {Array<Object>} binsList - List of bin objects with _id, binId, location {latitude, longitude}, currentFillLevel
  * @param {Object} [startLocation] - Optional starting depot location { latitude, longitude }
   * @returns {Object} { optimizedSequence, estimatedDistanceKm, estimatedTimeMinutes, algorithm }
   */
  optimizeCollectionRoute(binsList, startLocation = null) {
    if (!binsList || binsList.length === 0) {
      return {
        optimizedSequence: [],
        estimatedDistanceKm: 0,
        estimatedTimeMinutes: 0,
        algorithm: 'Greedy Nearest Neighbor (Haversine)',
      };
    }

    // Clone unvisited bins array
    const unvisited = [...binsList];

    // Priority sorting: Sort high priority (overflowing >=90% & full >=70%) first
    unvisited.sort((a, b) => (b.currentFillLevel || 0) - (a.currentFillLevel || 0));

    // Starting reference coordinates
    let currentLat = startLocation?.latitude || unvisited[0].location?.latitude || 28.6139;
    let currentLon = startLocation?.longitude || unvisited[0].location?.longitude || 77.209;

    const optimizedSequence = [];
    let totalDistanceKm = 0;
    let stepOrder = 1;

    while (unvisited.length > 0) {
      let nearestIndex = 0;
      let minDistance = Infinity;

      for (let i = 0; i < unvisited.length; i++) {
        const bin = unvisited[i];
        const dist = this.calculateHaversineDistance(
          currentLat,
          currentLon,
          bin.location.latitude,
          bin.location.longitude
        );

        if (dist < minDistance) {
          minDistance = dist;
          nearestIndex = i;
        }
      }

      const nextBin = unvisited.splice(nearestIndex, 1)[0];
      const legDistance = minDistance === Infinity ? 0 : Math.round(minDistance * 100) / 100;
      totalDistanceKm += legDistance;

      optimizedSequence.push({
        stepOrder: stepOrder++,
        bin: nextBin,
        distanceFromPreviousKm: legDistance,
      });

      currentLat = nextBin.location.latitude;
      currentLon = nextBin.location.longitude;
    }

    // Estimate time: Assumes 30 km/h travel speed + 10 minutes collection time per bin
    const travelTimeMinutes = (totalDistanceKm / 30) * 60;
    const collectionTimeMinutes = binsList.length * 10;
    const estimatedTimeMinutes = Math.round(travelTimeMinutes + collectionTimeMinutes);

    return {
      optimizedSequence,
      estimatedDistanceKm: Math.round(totalDistanceKm * 100) / 100,
      estimatedTimeMinutes,
      algorithm: 'Greedy Nearest Neighbor + Haversine Distance (Deterministic Heuristic)',
      limitations:
        'Uses straight-line Haversine distance without live traffic grid data. For production turn-by-turn routing, connect OSRM or Mapbox Directions API.',
    };
  }

  _toRadians(degrees) {
    return (degrees * Math.PI) / 180;
  }
}

export default new RouteOptimizationService();
