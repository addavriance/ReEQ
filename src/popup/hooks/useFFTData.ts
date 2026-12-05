import {useEffect, useState} from 'react';
import {FFT_UPDATE_RATE} from '@/popup/utils/constants';

/** Poll FFT data only while the visualizer has an EQ-enabled tab. */
export function useFFTData(tabId: number | null) {
    const [fftData, setFFTData] = useState<number[]>([]);

    useEffect(() => {
        setFFTData([]);
        if (tabId === null) return;

        let disposed = false;
        let pending = false;
        const fetchFFT = async () => {
            if (disposed || pending) return;

            pending = true;
            try {
                const response = await chrome.runtime.sendMessage({type: 'getFFT'});
                if (!disposed && Array.isArray(response?.fft)) {
                    setFFTData(response.fft);
                }
            } catch {
                // Capture may have stopped while this request was in flight.
            } finally {
                pending = false;
            }
        };

        void fetchFFT();
        const intervalId = setInterval(fetchFFT, 1000 / FFT_UPDATE_RATE);

        return () => {
            disposed = true;
            clearInterval(intervalId);
        };
    }, [tabId]);

    return fftData;
}
