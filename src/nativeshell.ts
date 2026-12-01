/**
 * List of jellyfin-web features requested via AppHost.supports() function.
 */
const features = [
	'displaylanguage',
	'exit',
	'exitmenu',
	'externallinks',
	'htmlaudioautoplay',
	'htmlvideoautoplay',
	'multiserver',
	'remoteaudio',
	'remotecontrol',
	'remotevideo',
	'screensaver',
	'subtitleappearancesettings',
	'subtitleburnsettings',
	'targetblank',
];

export function createNativeShell() {
	return `(() => {
		const features = ${JSON.stringify(features)};
		window.NativeShell = {
			getPlugins: () => [],
			selectServer: () => window.ReactNativeWebView.postMessage('org.jellyfin.vega.selectServer'),
			AppHost: {
				exit: () => window.ReactNativeWebView.postMessage('org.jellyfin.vega.exit'),
				init: async () => {
					console.log('Initializing Vega OS native shell');
				},
				getDefaultLayout: () => 'tv',
				getDeviceProfile: (profileBuilder) => {
					// Progressive MKV fallback can stall after seeking on Vega WebView.
					const profile = profileBuilder({ enableMkvProgressive: false });
					profile.TranscodingProfiles = profile.TranscodingProfiles.filter(
						p => !(p.Type === 'Video' && p.Protocol === 'http')
					);
					for (const p of profile.TranscodingProfiles) {
						if (p.Type === 'Video' && p.Protocol === 'hls') {
							p.Container = 'mp4';
							p.VideoCodec = 'hevc,h264';
							p.AudioCodec = 'aac';
							p.BreakOnNonKeyFrames = false;
						}
					}
					return profile;
				},
				supports: (feature) => features.includes(feature.toLowerCase()),
			},
		};
	})();`;
}
