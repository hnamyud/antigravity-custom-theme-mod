window.__AGY_LAZY_STUDIO__ = function(ctx) {
  const {
    THEMES,
    THEME_KEYS,
    DEFAULT_THEME_KEY,
    STORAGE_THEME,
    STORAGE_BUBBLE,
    STORAGE_INPUT,
    STORAGE_DIMMING,
    STORAGE_WP_ENABLED,
    STORAGE_WP_MODE,
    STORAGE_CUSTOM_WP,
    STORAGE_CUSTOM_VIDEO,
    STORAGE_TASK_VOICE_ENABLED,
    STORAGE_TASK_VOICE_VOL,
    STORAGE_CUSTOM_GREETINGS,
    STORAGE_USER_AVATAR,
    STORAGE_AGENT_AVATAR,
    STORAGE_GLASS_BLUR,
    STORAGE_AVATAR_SIZE,
    STORAGE_AVATAR_RADIUS,
    STORAGE_BOOT_INTRO,
    STORAGE_SKETCH_REVEAL,
    STORAGE_TAWA_GREETING,
    STORAGE_LIQUID_GLASS,
    STORAGE_LIQUID_REFRACT,
    CHECK_SVG,
    INPUT_STYLES,
    escapeHtml,
    canonicalMediaKey,
    isSameMediaUrl,
    deriveMediaName,
    getMediaLibrary,
    upsertSavedMedia,
    removeSavedMediaFromStore,
    normalizeGreetingLines,
    getState,
    resolveMediaUrl,
    sanitizeCssUrl,
    applyTheme,
    syncEmptyGreeting,
    playOneShotTaskAudio,
    playRandomTaskVoice,
    mountBootSequence,
    triggerSketchBloomReveal,
  } = ctx;
  function compressAvatarFile(file, callback) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const size = 192;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const natW = img.naturalWidth || size;
          const natH = img.naturalHeight || size;
          const side = Math.min(natW, natH);
          const sx = Math.max(0, Math.floor((natW - side) / 2));
          const sy = Math.max(0, Math.floor((natH - side) / 2));
          ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
          const out = canvas.toDataURL('image/webp', 0.88);
          callback(out && out.startsWith('data:image/webp') ? out : canvas.toDataURL('image/png'));
        } catch (e) {
          callback(String(reader.result || ''));
        }
      };
      img.onerror = () => callback(String(reader.result || ''));
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  function openCustomThemeModal() {
    let backdrop = document.getElementById('agy-custom-theme-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'agy-custom-theme-modal-backdrop';
      backdrop.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 32px;
        background: rgba(0, 0, 0, 0.72);
      `;

      backdrop.innerHTML = `
        <div id="agy-custom-theme-modal-dialog" style="background: rgba(14, 18, 30, 0.92); border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 22px; width: 100%; max-width: 900px; height: 86vh; max-height: 860px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 28px 72px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.26); font-family: system-ui, -apple-system, sans-serif;">
          <div id="agy-custom-theme-modal-header" style="display: flex; justify-content: space-between; align-items: center; padding: 18px 26px; border-bottom: 1px solid rgba(255, 255, 255, 0.10); background: rgba(255, 255, 255, 0.04);">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 17px; font-weight: 600; color: #f8fafc; letter-spacing: -0.2px;">Custom Theme Studio</span>
              <span id="agy-custom-theme-badge" style="font-size: 11.5px; padding: 2.5px 10px; border-radius: 9999px; background: rgba(255, 255, 255, 0.12); color: #e2e8f0; font-weight: 500; border: 1px solid rgba(255, 255, 255, 0.22);">${THEME_KEYS.length} Preset${THEME_KEYS.length > 1 ? 's' : ''}</span>
            </div>
            <button id="agy-theme-modal-close-btn" type="button" style="background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16); color: #e2e8f0; cursor: pointer; width: 32px; height: 32px; border-radius: 9999px; font-size: 15px; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease;">✕</button>
          </div>
          <div id="agy-theme-modal-body" style="flex: 1; overflow-y: auto; height: 100%;"></div>
        </div>
      `;

      document.body.appendChild(backdrop);

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.style.display = 'none';
      });
      backdrop.querySelector('#agy-theme-modal-close-btn').addEventListener('click', () => {
        backdrop.style.display = 'none';
      });
      if (window.__AGY_MODAL_AC__) {
        try { window.__AGY_MODAL_AC__.abort(); } catch (e) {}
      }
      window.__AGY_MODAL_AC__ = new AbortController();
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.style.display !== 'none') {
          backdrop.style.display = 'none';
        }
      }, { signal: window.__AGY_MODAL_AC__.signal });
    }

    backdrop.style.display = 'flex';
    const body = backdrop.querySelector('#agy-theme-modal-body');
    renderThemePanels(body);
  }

  const UI_STYLE_PACKS = [
    {
      id: 'liquid-wlop', cat: 'glass', name: 'Liquid Glass (WLOP)', badge: '3D Glass',
      desc: 'WLOP Cosmic · Kính lồi 3D WebGL2',
      config: { themeName: 'WLOP Cosmic', bubbleName: 'Liquid Glass Prism', inputStyle: 'liquid', liquidGlass: true, liquidRefraction: 68, dimming: 48, glassBlur: 6, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'liquid-prism', cat: 'glass', name: 'Liquid Glass Prism', badge: '3D Prism',
      desc: 'Lưới quang phổ · Kính pha lê 3D',
      config: { themeName: 'Liquid Glass Prism', bubbleName: 'Liquid Glass Prism', inputStyle: 'liquid', liquidGlass: true, liquidRefraction: 72, dimming: 42, glassBlur: 8, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'liquid-live', cat: 'glass', name: 'Liquid Glass Live', badge: '3D Video',
      desc: 'Video động · Khúc xạ WebGL2 3D',
      config: { themeName: 'Liquid Glass Live', bubbleName: 'Liquid Glass Live', inputStyle: 'liquid', liquidGlass: true, liquidRefraction: 64, dimming: 44, glassBlur: 5, wpMode: 'video', customVideo: '', wpEnabled: true }
    },
    {
      id: 'ascii-neon-rain', cat: 'ascii', name: 'Neon Rain ASCII', badge: 'ASCII Live',
      desc: 'Mưa phố Cyberpunk · Phản chiếu đèn neon',
      config: { themeName: 'Neon Rain ASCII', bubbleName: 'Neon Rain ASCII', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 50, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'ascii-koi-pond', cat: 'ascii', name: 'Koi Pond ASCII', badge: 'ASCII Live',
      desc: 'Cá Koi bơi · Gợn sóng & lá sen',
      config: { themeName: 'Koi Pond ASCII', bubbleName: 'Koi Pond ASCII', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 50, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'ascii-sakura-dusk', cat: 'ascii', name: 'Sakura Dusk ASCII', badge: 'ASCII Live',
      desc: 'Hoàng hôn tím · Cánh hoa bay ASCII',
      config: { themeName: 'Sakura Dusk ASCII', bubbleName: 'Sakura Dusk ASCII', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 50, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'ascii-star-voyage', cat: 'ascii', name: 'Star Voyage ASCII', badge: 'ASCII Live',
      desc: 'Du hành vũ trụ · Sao lao đa lớp',
      config: { themeName: 'Star Voyage ASCII', bubbleName: 'Star Voyage ASCII', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 50, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'ascii-moonlit', cat: 'ascii', name: 'Moonlit ASCII', badge: 'ASCII Live',
      desc: 'Trăng khuyết · Mây trôi & sao băng',
      config: { themeName: 'Moonlit ASCII', bubbleName: 'Moonlit ASCII', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 50, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'ascii-clawd', cat: 'ascii', name: 'Clawd ASCII', badge: 'ASCII Live',
      desc: 'Tia lửa xoay · Than hồng & Clawd tuần tra',
      config: { themeName: 'Clawd ASCII', bubbleName: 'Clawd ASCII', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 50, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'ascii-cloud-drift', cat: 'ascii', name: 'Cloud Drift ASCII', badge: 'ASCII Light',
      desc: 'Bầu trời xanh · Mây trắng & chim lượn',
      config: { themeName: 'Cloud Drift ASCII', bubbleName: 'Cloud Drift ASCII', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 22, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'ascii-honu-lagoon', cat: 'ascii', name: 'Honu Lagoon ASCII', badge: 'ASCII Live',
      desc: 'Đầm san hô · Rùa biển bơi & tia sáng',
      config: { themeName: 'Honu Lagoon ASCII', bubbleName: 'Honu Lagoon ASCII', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 48, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'ascii-jellyfish', cat: 'ascii', name: 'Jellyfish ASCII', badge: 'ASCII Live',
      desc: 'Đại dương sâu · Sứa phát sáng bồng bềnh',
      config: { themeName: 'Jellyfish ASCII', bubbleName: 'Jellyfish ASCII', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 50, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'ascii-lantern-night', cat: 'ascii', name: 'Lantern Night ASCII', badge: 'ASCII Live',
      desc: 'Đêm hoa đăng · Đèn lồng trôi sông phản chiếu',
      config: { themeName: 'Lantern Night ASCII', bubbleName: 'Lantern Night ASCII', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 50, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'ascii-fireflies', cat: 'ascii', name: 'Fireflies ASCII', badge: 'ASCII Live',
      desc: 'Đom đóm lập lòe · Đồng cỏ đêm đung đưa',
      config: { themeName: 'Fireflies ASCII', bubbleName: 'Fireflies ASCII', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 50, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'ascii-snow-cabin', cat: 'ascii', name: 'Snow Cabin ASCII', badge: 'ASCII Live',
      desc: 'Nhà gỗ ấm áp · Khói bếp & tuyết rơi đêm',
      config: { themeName: 'Snow Cabin ASCII', bubbleName: 'Snow Cabin ASCII', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 50, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'atmo-night-sea', cat: 'atmo', name: 'Night Sea', badge: 'Ocean Wave',
      desc: 'Biển đêm đầy sao · Sóng xanh cuộn êm đềm',
      config: { themeName: 'Night Sea', bubbleName: 'Night Sea', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 50, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'atmo-sunset-cloud', cat: 'atmo', name: 'Sunset Cloud', badge: 'Dusk Glow',
      desc: 'Hoàng hôn tím · Ánh san hô & mây trôi chậm',
      config: { themeName: 'Sunset Cloud', bubbleName: 'Sunset Cloud', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 50, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'atmo-terminal', cat: 'atmo', name: 'Terminal CRT', badge: 'CRT Glow',
      desc: 'Scanline CRT · Chữ xanh phosphor & >',
      config: { themeName: 'Terminal CRT', bubbleName: 'Terminal CRT', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 55, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'atmo-sakura', cat: 'atmo', name: 'Sakura Blossom', badge: 'Light Pastel',
      desc: 'Nền hồng sáng · Cánh hoa rơi nhẹ',
      config: { themeName: 'Sakura Blossom', bubbleName: 'Sakura Blossom', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 25, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'atmo-old-paper', cat: 'atmo', name: 'Old Paper', badge: 'Paper Light',
      desc: 'Giấy cổ sepia · Dịu mắt ban ngày',
      config: { themeName: 'Old Paper', bubbleName: 'Old Paper', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 25, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'tawa-classic', cat: 'classic', name: 'Tawa Classic Live', badge: 'Anime Live',
      desc: 'Gemini-chan Video · Sticker gốc',
      config: { themeName: 'Gemini-chan Live', bubbleName: 'Gemini-chan Live', inputStyle: 'sync', liquidGlass: false, liquidRefraction: 0, dimming: 48, glassBlur: 4, wpMode: 'video', customVideo: '', wpEnabled: true }
    },
    {
      id: 'furina-hydro', cat: 'classic', name: 'Furina Hydro Live', badge: 'Hydro Glass',
      desc: 'Furina Video · Kính phẳng thanh lịch',
      config: { themeName: 'Furina Live', bubbleName: 'Furina Live', inputStyle: 'glass', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 5, wpMode: 'video', customVideo: '', wpEnabled: true }
    },
    {
      id: 'midnight-minimal', cat: 'classic', name: 'Midnight Minimal', badge: 'Minimal',
      desc: 'Obsidian tối giản · Tắt sticker/3D',
      config: { themeName: 'Midnight Obsidian', bubbleName: 'Midnight Obsidian', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 55, glassBlur: 4, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-halftone-dawn', cat: 'official', name: 'Halftone Dawn', badge: 'Riso Light',
      desc: 'In Risograph bình minh · Chấm halftone thở',
      config: { themeName: 'Halftone Dawn', bubbleName: 'Halftone Dawn', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 20, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-halftone-dusk', cat: 'official', name: 'Halftone Dusk', badge: 'Riso Dark',
      desc: 'In Risograph hoàng hôn · Mặt trời than hồng',
      config: { themeName: 'Halftone Dusk', bubbleName: 'Halftone Dusk', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-plotter-tide', cat: 'official', name: 'Plotter Tide', badge: 'Plotter Light',
      desc: 'Nét bút vẽ thủy triều tự vẽ trên giấy ấm',
      config: { themeName: 'Plotter Tide', bubbleName: 'Plotter Tide', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 20, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-plotter-tide-night', cat: 'official', name: 'Plotter Tide Night', badge: 'Plotter Dark',
      desc: 'Biểu đồ thủy triều nét mực sáng trên giấy đêm',
      config: { themeName: 'Plotter Tide Night', bubbleName: 'Plotter Tide Night', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-dither-dunes', cat: 'official', name: 'Dither Dunes', badge: '1-Bit Light',
      desc: 'Đồi cát 1-bit trên giấy cát & mặt trời đất nung',
      config: { themeName: 'Dither Dunes', bubbleName: 'Dither Dunes', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 20, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-dither-dunes-night', cat: 'official', name: 'Dither Dunes Night', badge: '1-Bit Dark',
      desc: 'Đồi cát chấm sáng trong đêm & mặt trời đỏ',
      config: { themeName: 'Dither Dunes Night', bubbleName: 'Dither Dunes Night', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-paper-garden', cat: 'official', name: 'Paper Garden', badge: 'Paper Light',
      desc: 'Lá cắt giấy viền trang trắng & hoa san hô',
      config: { themeName: 'Paper Garden', bubbleName: 'Paper Garden', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 20, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-paper-garden-kraft', cat: 'official', name: 'Paper Garden Kraft', badge: 'Paper Dark',
      desc: 'Lá cắt giấy trên nền kraft tối & hoa san hô',
      config: { themeName: 'Paper Garden Kraft', bubbleName: 'Paper Garden Kraft', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-honu-lagoon', cat: 'official', name: 'Honu Lagoon SVG', badge: 'SVG Light',
      desc: 'Đầm san hô ASCII sáng · Rùa biển bơi quanh đảo',
      config: { themeName: 'Honu Lagoon SVG', bubbleName: 'Honu Lagoon SVG', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 20, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-koi-mosaic', cat: 'official', name: 'Koi Mosaic', badge: 'Mosaic Light',
      desc: 'Hồ cá Koi lát gạch · Lá sen & gợn sóng nhẹ',
      config: { themeName: 'Koi Mosaic', bubbleName: 'Koi Mosaic', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 20, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-night-reef', cat: 'official', name: 'Night Reef', badge: 'SVG Dark',
      desc: 'Rạn san hô đêm · Rùa & cá đuối phát quang',
      config: { themeName: 'Night Reef', bubbleName: 'Night Reef', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-snow-pines', cat: 'official', name: 'Snow Pines', badge: 'SVG Dark',
      desc: 'Rừng thông ASCII hoàng hôn · Tuyết rơi nhẹ',
      config: { themeName: 'Snow Pines', bubbleName: 'Snow Pines', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-braille-stars', cat: 'official', name: 'Braille Stars', badge: 'Braille',
      desc: 'Bầu trời sao vẽ từng chấm trên lưới Braille',
      config: { themeName: 'Braille Stars', bubbleName: 'Braille Stars', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-block-clouds', cat: 'official', name: 'Block Clouds', badge: 'Teletext',
      desc: 'Mây đêm khối vuông trên lưới Teletext trôi chậm',
      config: { themeName: 'Block Clouds', bubbleName: 'Block Clouds', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-vector-range', cat: 'official', name: 'Vector Range', badge: 'Phosphor',
      desc: 'Dãy núi phosphor & tia quét hổ phách vẽ lại',
      config: { themeName: 'Vector Range', bubbleName: 'Vector Range', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-departure-board', cat: 'official', name: 'Departure Board', badge: 'Amber LED',
      desc: 'Bảng giờ bay LED hổ phách lật chữ từng dòng',
      config: { themeName: 'Departure Board', bubbleName: 'Departure Board', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-blueprint', cat: 'official', name: 'Blueprint', badge: 'Cyanotype',
      desc: 'Bản vẽ kỹ thuật xanh · Sao chổi xoay quỹ đạo',
      config: { themeName: 'Blueprint', bubbleName: 'Blueprint', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-deep-water', cat: 'official', name: 'Deep Water', badge: 'Ocean SVG',
      desc: 'Tia nắng xuyên biển sâu & rùa biển lặng lẽ',
      config: { themeName: 'Deep Water', bubbleName: 'Deep Water', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-aurora', cat: 'official', name: 'Aurora', badge: 'Aurora SVG',
      desc: 'Cực quang Bắc Cực uốn lượn trên đỉnh núi tối',
      config: { themeName: 'Aurora', bubbleName: 'Aurora', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'official-ember', cat: 'official', name: 'Ember', badge: 'Ember SVG',
      desc: 'Ánh lửa ấm góc màn hình & tàn tro bay lên',
      config: { themeName: 'Ember', bubbleName: 'Ember', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'shader-event-horizon', cat: 'shader', name: 'Event Horizon', badge: 'Black Hole',
      desc: 'Hố đen Schwarzschild · Đĩa bồi tụ & vòng photon',
      config: { themeName: 'Event Horizon', bubbleName: 'Event Horizon', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'shader-blue-marble', cat: 'shader', name: 'Blue Marble', badge: 'Earth ISS',
      desc: 'Trái Đất từ quỹ đạo · Mây xoáy, ánh nắng & đèn đêm',
      config: { themeName: 'Blue Marble', bubbleName: 'Blue Marble', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'shader-matrix-rain', cat: 'shader', name: 'Matrix Rain', badge: 'Digital Rain',
      desc: 'Mưa mã số 2 tầng WebGL2 · Phản ứng theo con trỏ',
      config: { themeName: 'Matrix Rain', bubbleName: 'Matrix Rain', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'shader-fourfiveone', cat: 'shader', name: 'FourFiveOne', badge: 'Fluid Fire',
      desc: 'Ngọn lửa lỏng Fahrenheit 451 & tàn hồng bay lên',
      config: { themeName: 'FourFiveOne', bubbleName: 'FourFiveOne', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'shader-moebius', cat: 'shader', name: 'Moebius', badge: '3D Ribbon',
      desc: 'Dải Möbius 3D raymarched ánh sắc cầu vồng',
      config: { themeName: 'Moebius', bubbleName: 'Moebius', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'shader-aurora-curtains', cat: 'shader', name: 'Aurora Curtains', badge: 'Northern Lights',
      desc: 'Màn cực quang uốn lượn & bóng hồ đêm Bắc Cực',
      config: { themeName: 'Aurora Curtains', bubbleName: 'Aurora Curtains', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'shader-holo-damascus-dark', cat: 'shader', name: 'Holo Damascus Dark', badge: 'Prism Dark',
      desc: 'Vân thép Damascus phát quang ánh sắc trên nền tối',
      config: { themeName: 'Holo Damascus Dark', bubbleName: 'Holo Damascus Dark', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'shader-holo-damascus-light', cat: 'shader', name: 'Holo Damascus Light', badge: 'Prism Light',
      desc: 'Lụa ngọc trai sáng · Đường vân ánh sắc dịu mắt',
      config: { themeName: 'Holo Damascus Light', bubbleName: 'Holo Damascus Light', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 20, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'shader-cosmos', cat: 'shader', name: 'Cosmos', badge: 'Deep Nebula',
      desc: 'Tinh vân vũ trụ đa tầng & trường sao parallax',
      config: { themeName: 'Cosmos', bubbleName: 'Cosmos', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'shader-dark-fleet', cat: 'shader', name: 'Dark Fleet', badge: 'Tactical',
      desc: 'Radar chỉ huy không gian & vệt tàu siêu thanh',
      config: { themeName: 'Dark Fleet', bubbleName: 'Dark Fleet', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'overhaul-claudecord-ash', cat: 'overhaul', name: 'Claudecord Ash', badge: 'Discord Ash',
      desc: 'Giao diện Discord Ash · Viền blurple & thẻ embed',
      config: { themeName: 'Claudecord Ash', bubbleName: 'Claudecord Ash', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'overhaul-claudecord-dark', cat: 'overhaul', name: 'Claudecord Dark', badge: 'Discord Dark',
      desc: 'Giao diện Discord Dark hiện đại · Viền blurple',
      config: { themeName: 'Claudecord Dark', bubbleName: 'Claudecord Dark', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'overhaul-claudecord-onyx', cat: 'overhaul', name: 'Claudecord Onyx', badge: 'Discord OLED',
      desc: 'Giao diện Discord OLED đen sâu · Tương phản cao',
      config: { themeName: 'Claudecord Onyx', bubbleName: 'Claudecord Onyx', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'overhaul-claudecord-light', cat: 'overhaul', name: 'Claudecord Light', badge: 'Discord Light',
      desc: 'Giao diện Discord nền sáng · Bong bóng tím nhạt',
      config: { themeName: 'Claudecord Light', bubbleName: 'Claudecord Light', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 20, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'overhaul-pixel-office', cat: 'overhaul', name: 'Pixel Office', badge: 'Pixel Agents',
      desc: 'Văn phòng pixel 2D · Dev đi lại giữa bàn, server & bếp',
      config: { themeName: 'Pixel Office', bubbleName: 'Pixel Office', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'overhaul-pixel-cats', cat: 'overhaul', name: 'Pixel Cats', badge: 'Cozy Pixel',
      desc: 'Phòng đêm cửa sổ trăng sao & 3 chú mèo pixel',
      config: { themeName: 'Pixel Cats', bubbleName: 'Pixel Cats', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'overhaul-cat-parade', cat: 'overhaul', name: 'Cat Parade', badge: 'Pixel Parade',
      desc: 'Đêm đèn lồng · Đoàn mèo pixel diễu hành cuối trang',
      config: { themeName: 'Cat Parade', bubbleName: 'Cat Parade', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'overhaul-bat-cave', cat: 'overhaul', name: 'Bat Cave', badge: 'Dark HUD',
      desc: 'Dark Knight HUD · Logo xoay, đồng hồ & radar chiến thuật',
      config: { themeName: 'Bat Cave', bubbleName: 'Bat Cave', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'scenery-snowfall', cat: 'scenery', name: 'Snowfall', badge: 'Winter',
      desc: 'Đêm tuyết rơi nhẹ qua rừng thông & ánh trăng mờ',
      config: { themeName: 'Snowfall', bubbleName: 'Snowfall', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'scenery-rainy-window', cat: 'scenery', name: 'Rainy Window', badge: 'Rain Bokeh',
      desc: 'Cửa sổ đêm mưa · Ánh đèn bokeh & giọt nước lăn chậm',
      config: { themeName: 'Rainy Window', bubbleName: 'Rainy Window', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'scenery-paper-sunset', cat: 'scenery', name: 'Paper Sunset', badge: 'Cut Paper',
      desc: 'Hoàng hôn giấy cắt nhiều lớp · Mặt trời ấm & chim bay',
      config: { themeName: 'Paper Sunset', bubbleName: 'Paper Sunset', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'scenery-garden', cat: 'scenery', name: 'Garden', badge: 'Day Light',
      desc: 'Vườn lá ban ngày dịu mắt · Bướm bay & nắng ấm',
      config: { themeName: 'Garden', bubbleName: 'Garden', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 20, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'scenery-starry-acropolis', cat: 'scenery', name: 'Starry Acropolis', badge: 'Night Sky',
      desc: 'Đền Parthenon trên đồi cao dưới bầu trời sao Hy Lạp',
      config: { themeName: 'Starry Acropolis', bubbleName: 'Starry Acropolis', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'scenery-neon-tokyo', cat: 'scenery', name: 'Neon Tokyo', badge: 'Cyberpunk',
      desc: 'Phố đêm Tokyo mưa neon · Biển hiệu hồng & xanh lam',
      config: { themeName: 'Neon Tokyo', bubbleName: 'Neon Tokyo', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'scenery-marina-bay', cat: 'scenery', name: 'Marina Bay', badge: 'Harbor',
      desc: 'Chạng vạng vịnh Marina · Ánh đèn & sóng nước lấp lánh',
      config: { themeName: 'Marina Bay', bubbleName: 'Marina Bay', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'scenery-wired-dusk', cat: 'scenery', name: 'Wired Dusk', badge: 'Twilight',
      desc: 'Hoàng hôn anime cổ điển · Cột điện & dây cáp đung đưa',
      config: { themeName: 'Wired Dusk', bubbleName: 'Wired Dusk', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'scenery-hive-night', cat: 'scenery', name: 'Hive Night', badge: 'Hex Grid',
      desc: 'Lưới tổ ong hình học phát sáng nhịp vàng hổ phách',
      config: { themeName: 'Hive Night', bubbleName: 'Hive Night', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    },
    {
      id: 'scenery-sparks', cat: 'scenery', name: 'Sparks of Civilization', badge: 'Ember Night',
      desc: 'Ánh lửa làng quê đêm sao & tàn lửa bay lên',
      config: { themeName: 'Sparks of Civilization', bubbleName: 'Sparks of Civilization', inputStyle: 'minimal', liquidGlass: false, liquidRefraction: 0, dimming: 45, glassBlur: 0, wpMode: 'image', customWp: '', wpEnabled: true }
    }
  ];

  const PACK_TABS = [
    { id: 'all', label: 'Tất cả' },
    { id: 'official', label: 'Claude Official' },
    { id: 'shader', label: 'GPU Shaders' },
    { id: 'overhaul', label: 'UI & Scenes' },
    { id: 'scenery', label: 'Scenery' },
    { id: 'glass', label: 'Liquid Glass' },
    { id: 'ascii', label: 'ASCII Live' },
    { id: 'atmo', label: 'Atmosphere' },
    { id: 'classic', label: 'Classic' }
  ];

  function isStylePackActive(pack, st) {
    const c = pack.config;
    if (!st.wpEnabled || st.themeName !== c.themeName || st.bubbleName !== c.bubbleName || st.inputStyle !== c.inputStyle || Boolean(st.liquidGlass) !== Boolean(c.liquidGlass) || st.wpMode !== c.wpMode) {
      return false;
    }
    return c.wpMode === 'video' ? !st.customVideo : !st.customWp;
  }

  function renderThemePanels(container, appliedPackName, activeCat = 'all') {
    const st = getState();
    const prevScrollEl = container.querySelector('#agy-theme-scroll-container');
    const prevScrollTop = prevScrollEl ? prevScrollEl.scrollTop : 0;
    const mainTheme = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY];
    const effUserAv = st.userAvatar === 'none' ? '' : (st.userAvatar || mainTheme.userAvatar || '');
    const effAgentAv = st.agentAvatar === 'none' ? '' : (st.agentAvatar || mainTheme.agentAvatar || '');
    const availablePacks = UI_STYLE_PACKS.filter((p) => Boolean(THEMES[p.config.themeName]));
    const visiblePacks = activeCat === 'all' ? availablePacks : availablePacks.filter((p) => p.cat === activeCat);

    container.innerHTML = `
      <div id="agy-theme-scroll-container" style="padding: 24px 32px 48px 32px; max-width: 860px; margin: 0 auto; overflow-y: auto; height: 100%; color: #f4f4f5;">
        <div style="margin-bottom: 18px;">
          <div style="display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 8px; margin-bottom: 10px;">
            <div>
              <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-bottom: 2px;">UI Style Packs (Áp dụng trọn bộ)</div>
              <div style="font-size: 12.5px; color: #a1a1aa;">Chọn 1 phong cách để áp dụng đồng bộ nền, bong bóng chat, khung nhập, hiệu ứng kính 3D/ASCII và màu chữ trong 1 lần bấm.</div>
            </div>
            <span id="agy-style-pack-status" style="font-size: 11.5px; color: #bae6fd; font-weight: 500;">${appliedPackName ? `✓ Đã áp dụng trọn bộ: ${escapeHtml(appliedPackName)}` : ''}</span>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px;">
            ${PACK_TABS.map((tab) => {
              const cnt = tab.id === 'all' ? availablePacks.length : availablePacks.filter((p) => p.cat === tab.id).length;
              const isTab = tab.id === activeCat;
              return `<button type="button" class="agy-pack-tab-btn" data-cat="${escapeHtml(tab.id)}" style="padding: 4px 11px; border-radius: 9999px; font-size: 11.5px; font-weight: ${isTab ? '600' : '500'}; cursor: pointer; border: 1px solid ${isTab ? 'rgba(186,230,253,0.65)' : 'rgba(255,255,255,0.16)'}; background: ${isTab ? 'rgba(186,230,253,0.18)' : 'rgba(255,255,255,0.05)'}; color: ${isTab ? '#ffffff' : '#cbd5e1'};">${escapeHtml(tab.label)} (${cnt})</button>`;
            }).join('')}
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(195px, 1fr)); gap: 10px;">
            ${visiblePacks.map((pack) => {
              const th = THEMES[pack.config.themeName] || {};
              const isSelected = isStylePackActive(pack, st);
              const wpThumb = resolveMediaUrl(th.wallpaper);
              const thumbBg = wpThumb
                ? `linear-gradient(180deg, rgba(6,10,20,0.12), rgba(7,11,20,0.86)), url('${sanitizeCssUrl(wpThumb)}')`
                : (th.pureBg || th.bg || 'linear-gradient(135deg, #0f172a, #1e293b)');
              const is3D = Boolean(pack.config.liquidGlass);
              const isOff = pack.cat === 'official';
              const isSh = pack.cat === 'shader';
              const isOv = pack.cat === 'overhaul';
              const isSc = pack.cat === 'scenery';
              const badgeColor = is3D ? '#e0f2fe' : (isOff ? '#fde68a' : (isSh ? '#e9d5ff' : (isOv ? '#c7d2fe' : (isSc ? '#a7f3d0' : (pack.cat === 'ascii' ? '#a5f3fc' : '#f4f4f5')))));
              const badgeBorder = is3D ? 'rgba(186,230,253,0.45)' : (isOff ? 'rgba(251,191,36,0.48)' : (isSh ? 'rgba(192,132,252,0.50)' : (isOv ? 'rgba(99,102,241,0.55)' : (isSc ? 'rgba(52,211,153,0.50)' : 'rgba(255,255,255,0.28)'))));
              const badgeBg = is3D ? 'rgba(56,189,248,0.22)' : (isOff ? 'rgba(180,83,9,0.42)' : (isSh ? 'rgba(88,28,135,0.46)' : (isOv ? 'rgba(67,56,202,0.44)' : (isSc ? 'rgba(6,95,70,0.44)' : 'rgba(15,23,42,0.68)'))));
              return `
                <div class="agy-style-pack-card" data-pack-id="${escapeHtml(pack.id)}" style="border-radius: 14px; border: ${isSelected ? '1.5px solid rgba(186, 230, 253, 0.78)' : '1px solid rgba(255, 255, 255, 0.14)'}; background: ${isSelected ? 'rgba(186, 230, 253, 0.11)' : 'rgba(255, 255, 255, 0.04)'}; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16); overflow: hidden; cursor: pointer; display: flex; flex-direction: column; content-visibility: auto; contain-intrinsic-size: auto 108px; transition: border-color 0.15s ease, background-color 0.15s ease;">
                  <div style="height: 52px; width: 100%; background-image: ${thumbBg}; background-size: cover; background-position: ${th.bgPosition || 'center'}; position: relative; padding: 7px 10px; display: flex; justify-content: space-between; align-items: flex-start;">
                    <span style="font-size: 10px; font-weight: 600; padding: 2px 7px; border-radius: 9999px; background: ${badgeBg}; border: 1px solid ${badgeBorder}; color: ${badgeColor};">${escapeHtml(pack.badge)}</span>
                    <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
                  </div>
                  <div style="padding: 8px 10px 9px;">
                    <div style="font-size: 12.5px; font-weight: 600; color: #f8fafc; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(pack.name)}</div>
                    <div style="font-size: 11px; color: #a1a1aa; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-top: 2px;">${escapeHtml(pack.desc)}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div style="border: 1px solid ${mainTheme.borderColor}; background: ${mainTheme.cardBg || 'rgba(255, 255, 255, 0.06)'}; border-radius: 16px; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16); padding: 16px 20px; margin-bottom: 14px; display: flex; flex-direction: column; gap: 12px;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
            <div>
              <div style="font-size: 14.5px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Liquid Glass, Refraction &amp; Config</div>
              <div style="font-size: 12.5px; color: #a1a1aa;">Tune WebGL2 optical refraction, frost blur, artwork clarity, or share config JSON.</div>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-wp-toggle" type="checkbox" ${st.wpEnabled ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Backdrop
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #a1a1aa;">
                Dim
                <input id="agy-dim-slider" type="range" min="15" max="92" value="${st.dimming}" style="width: 84px; cursor: pointer; accent-color: #ffffff; height: 5px;" />
                <span id="agy-dim-val" style="min-width: 32px; text-align: right;">${st.dimming}%</span>
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #a1a1aa;">
                Blur
                <input id="agy-blur-slider" type="range" min="0" max="16" value="${st.glassBlur}" style="width: 72px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 5px;" />
                <span id="agy-blur-val" style="min-width: 30px; text-align: right;">${st.glassBlur}px</span>
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #a1a1aa;">
                Refract
                <input id="agy-refract-slider" type="range" min="0" max="100" value="${st.liquidRefraction}" style="width: 72px; cursor: pointer; accent-color: ${mainTheme.secondary || mainTheme.primary}; height: 5px;" />
                <span id="agy-refract-val" style="min-width: 32px; text-align: right;">${st.liquidRefraction}%</span>
              </label>
              <div style="display: inline-flex; border-radius: 9999px; overflow: hidden; border: 1px solid ${mainTheme.borderColor}; background: rgba(0,0,0,0.28);">
                <button id="agy-mode-image" type="button" style="padding: 4px 11px; font-size: 11.5px; cursor: pointer; border: none; background: ${st.wpMode === 'image' ? 'rgba(255,255,255,0.18)' : 'transparent'}; color: ${st.wpMode === 'image' ? '#ffffff' : '#a1a1aa'}; font-weight: ${st.wpMode === 'image' ? '600' : '400'};">Ảnh tĩnh</button>
                <button id="agy-mode-video" type="button" style="padding: 4px 11px; font-size: 11.5px; cursor: pointer; border: none; border-left: 1px solid ${mainTheme.borderColor}; background: ${st.wpMode === 'video' ? 'rgba(255,255,255,0.18)' : 'transparent'}; color: ${st.wpMode === 'video' ? '#ffffff' : '#a1a1aa'}; font-weight: ${st.wpMode === 'video' ? '600' : '400'};">Video động</button>
              </div>
              <label style="padding: 5px 11px; border-radius: 9999px; background: rgba(255, 255, 255, 0.10); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                Chọn Ảnh / Video
                <input id="agy-wp-upload" type="file" accept="image/*,video/mp4,video/webm,video/quicktime,video/*" style="display: none;" />
              </label>
              <button id="agy-export-btn" type="button" style="padding: 5px 11px; border-radius: 9999px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.18); color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                Export JSON
              </button>
              <button id="agy-import-toggle" type="button" style="padding: 5px 11px; border-radius: 9999px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.18); color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                Import JSON
              </button>
              <button id="agy-reset-btn" type="button" style="padding: 5px 11px; border-radius: 9999px; background: rgba(239, 68, 68, 0.14); border: 1px solid rgba(239, 68, 68, 0.35); color: #fca5a5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                Reset
              </button>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.07);">
            <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #e2e8f0; font-weight: 500; cursor: pointer;">
                <input id="agy-liquid-toggle" type="checkbox" ${st.liquidGlass ? 'checked' : ''} style="accent-color: ${mainTheme.secondary || mainTheme.primary}; cursor: pointer;" />
                Liquid Glass (WebGL2)
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-boot-toggle" type="checkbox" ${st.bootIntro ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Boot Intro + Tawa Voice
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-sketch-toggle" type="checkbox" ${st.sketchReveal ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Vẽ nét → Loang màu
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-greeting-toggle" type="checkbox" ${st.tawaGreeting ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Câu chào Custom
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-task-voice-toggle" type="checkbox" ${st.taskVoiceEnabled ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Voice xong Task
              </label>
              <span id="agy-upload-status" style="font-size: 11.5px; color: #93c5fd;"></span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <button id="agy-custom-vg-toggle" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #e4e4e7; font-size: 11.5px; cursor: pointer;">
                Tùy chỉnh Voice &amp; Câu chào ▾
              </button>
              <button id="agy-replay-boot-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #e4e4e7; font-size: 11.5px; cursor: pointer;">
                Replay Intro
              </button>
              <button id="agy-replay-reveal-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #e4e4e7; font-size: 11.5px; cursor: pointer;">
                Replay Vẽ Nền
              </button>
            </div>
          </div>
          <div id="agy-custom-vg-box" style="display: none; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.08);">
            <div style="display: flex; flex-direction: column; gap: 8px; background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 12px;">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span style="font-size: 12.5px; font-weight: 600; color: #f4f4f5;">Voice báo xong Task (Random)</span>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <button id="agy-task-voice-test" type="button" title="Nghe thử ngẫu nhiên" style="padding: 4px 8px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); color: #e4e4e7; font-size: 11.5px; cursor: pointer;">🎲 Test</button>
                  <label style="padding: 4px 9px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 11.5px; cursor: pointer; white-space: nowrap;">
                    Thêm Voice
                    <input id="agy-task-voice-upload" type="file" multiple accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac" style="display: none;" />
                  </label>
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 11.5px; color: #a1a1aa;">Âm lượng</span>
                <input id="agy-task-voice-vol" type="range" min="0" max="100" value="${st.taskVoiceVol}" style="flex: 1; cursor: pointer; accent-color: ${mainTheme.primary}; height: 5px;" />
                <span id="agy-task-voice-vol-val" style="min-width: 34px; text-align: right; font-size: 11.5px; color: #d4d4d8;">${st.taskVoiceVol}%</span>
              </div>
              <div id="agy-task-voice-list" style="display: flex; flex-direction: column; gap: 5px; max-height: 112px; overflow-y: auto;"></div>
              <div style="font-size: 11px; color: #71717a;">Chỉ tạo Audio khi tác vụ vừa xong rồi tự hủy (0 MB RAM khi rảnh).</div>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px; background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 12px;">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                <span style="font-size: 12.5px; font-weight: 600; color: #f4f4f5;">Câu chào Custom (mỗi dòng 1 câu)</span>
                <span id="agy-greeting-msg" style="font-size: 11px; color: #93c5fd;"></span>
              </div>
              <textarea id="agy-greeting-lines" rows="4" placeholder="Nhập câu chào riêng của bạn (mỗi dòng 1 câu)..." style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.38); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 7px; padding: 7px 9px; font-size: 12px; resize: vertical; line-height: 1.45;">${escapeHtml((st.customGreetings || []).join('\n'))}</textarea>
              <div style="display: flex; justify-content: flex-end; gap: 8px;">
                <button id="agy-greeting-reset" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14); color: #d4d4d8; font-size: 11.5px; cursor: pointer;">Xóa hết</button>
                <button id="agy-greeting-save" type="button" style="padding: 4px 12px; border-radius: 7px; background: ${mainTheme.primary}; color: #090d16; font-weight: 600; font-size: 11.5px; border: none; cursor: pointer;">Lưu câu chào</button>
              </div>
            </div>
          </div>
          <div id="agy-import-box" style="display: none; flex-direction: column; gap: 8px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.08);">
            <textarea id="agy-import-text" rows="3" placeholder='Paste exported theme config JSON here (e.g. {"themeName":"WLOP Cosmic","dimming":45,...})' style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.35); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 8px; padding: 8px 10px; font-family: monospace; font-size: 12px; resize: vertical;"></textarea>
            <div style="display: flex; justify-content: flex-end; align-items: center; gap: 8px;">
              <span id="agy-import-msg" style="font-size: 12px; color: #fca5a5;"></span>
              <button id="agy-import-apply" type="button" style="padding: 5px 12px; border-radius: 7px; background: ${mainTheme.primary}; color: #090d16; font-weight: 600; font-size: 12px; border: none; cursor: pointer;">Apply JSON</button>
            </div>
          </div>
        </div>

        <div style="border: 1px solid ${mainTheme.borderColor}; background: ${mainTheme.cardBg || 'rgba(255, 255, 255, 0.06)'}; border-radius: 16px; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14); padding: 14px 20px; margin-bottom: 24px; display: flex; flex-direction: column; gap: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
            <div>
              <div style="font-size: 14px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Chat Avatars (User & AI Agent)</div>
              <div style="font-size: 12px; color: #a1a1aa;">Profile badges rendered beside chat messages (auto-compressed WebP).</div>
            </div>
            <div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <div id="agy-user-av-preview" style="width: 30px; height: 30px; border-radius: ${st.avatarRadius}%; border: 1.5px solid ${mainTheme.primary}; background: rgba(255,255,255,0.06) ${effUserAv ? `url('${effUserAv}') center/cover no-repeat` : ''}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #a1a1aa;">${effUserAv ? '' : 'U'}</div>
                <label style="padding: 4px 10px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                  User
                  <input id="agy-user-av-upload" type="file" accept="image/*" style="display: none;" />
                </label>
                <button id="agy-user-av-clear" type="button" style="padding: 4px 8px; border-radius: 7px; background: transparent; border: 1px solid rgba(255, 255, 255, 0.14); color: #a1a1aa; font-size: 11.5px; cursor: pointer;">Off</button>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <div id="agy-agent-av-preview" style="width: 30px; height: 30px; border-radius: ${st.avatarRadius}%; border: 1.5px solid ${mainTheme.secondary || mainTheme.primary}; background: rgba(255,255,255,0.06) ${effAgentAv ? `url('${effAgentAv}') center/cover no-repeat` : ''}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #a1a1aa;">${effAgentAv ? '' : 'AI'}</div>
                <label style="padding: 4px 10px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                  Agent
                  <input id="agy-agent-av-upload" type="file" accept="image/*" style="display: none;" />
                </label>
                <button id="agy-agent-av-clear" type="button" style="padding: 4px 8px; border-radius: 7px; background: transparent; border: 1px solid rgba(255, 255, 255, 0.14); color: #a1a1aa; font-size: 11.5px; cursor: pointer;">Off</button>
              </div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 20px; flex-wrap: wrap; padding-top: 6px; border-top: 1px solid rgba(255,255,255,0.07);">
            <label style="display: flex; align-items: center; gap: 8px; font-size: 12px; color: #a1a1aa;">
              Size
              <input id="agy-av-size" type="range" min="22" max="52" value="${st.avatarSize}" style="width: 100px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 5px;" />
              <span id="agy-av-size-val" style="min-width: 34px;">${st.avatarSize}px</span>
            </label>
            <label style="display: flex; align-items: center; gap: 8px; font-size: 12px; color: #a1a1aa;">
              Corner Radius
              <input id="agy-av-rad" type="range" min="0" max="50" value="${st.avatarRadius}" style="width: 100px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 5px;" />
              <span id="agy-av-rad-val" style="min-width: 34px;">${st.avatarRadius}%</span>
            </label>
          </div>
        </div>

        <div style="margin-bottom: 28px;">
          <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-bottom: 4px;">User Chat Bubble</div>
          <div style="font-size: 12.5px; color: #a1a1aa; margin-bottom: 14px;">Mix and match bubble frame & ornament independently from the active wallpaper.</div>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
            ${THEME_KEYS.map(name => {
              const th = THEMES[name];
              const isSelected = name === st.bubbleName;
              const stickerTop = th.isOrnament ? Math.round((th.stickerTop || 0) * 0.85) : Math.round((th.stickerTop || 0) * 0.74);
              const stickerW = Math.round((th.stickerW || 0) * 0.78);
              const stickerH = th.isOrnament ? Math.round((th.stickerH || 0) * 0.8) : Math.round((th.stickerH || 0) * 0.78);
              return `
                <div class="agy-bubble-card" data-name="${name}" style="position: relative; border-radius: 16px; border: ${isSelected ? '1.5px solid rgba(255, 255, 255, 0.72)' : '1px solid rgba(255, 255, 255, 0.14)'}; background: ${isSelected ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.04)'}; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16); padding: 24px 18px 14px 18px; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between; min-height: 112px; transition: border-color 0.15s ease, background-color 0.15s ease;">
                  <div style="display: flex; justify-content: center; align-items: center; width: 100%; margin-top: 6px; margin-bottom: 10px;">
                    <div style="position: relative; width: 192px; height: 46px; padding: 1.2px; border-radius: ${th.isScroll ? '6px' : '12px'}; background: ${th.frameBg}; box-shadow: 0 4px 14px rgba(0,0,0,0.45), 0 0 10px ${th.glow};">
                      <div style="position: relative; width: 100%; height: 100%; background: ${th.bg}; border: ${th.innerBorder || '1px solid ' + th.borderColor}; border-radius: ${th.isScroll ? '4px' : '11px'}; display: flex; align-items: center; padding: 0 16px;">
                        ${th.sticker ? `<div style="position: absolute; top: ${stickerTop}px; right: 8px; width: ${stickerW}px; height: ${stickerH}px; background-image: url('${th.sticker}'); background-size: contain; background-position: ${th.isOrnament ? 'center' : 'bottom center'}; background-repeat: no-repeat; pointer-events: none;"></div>` : ''}
                        <span style="font-size: 13.5px; font-weight: 500; color: ${th.textColor};">Hello ✨</span>
                      </div>
                    </div>
                  </div>
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 13.5px; font-weight: 500; color: #e4e4e7;">${name}</span>
                    <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div style="margin-bottom: 28px;">
          <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-bottom: 4px;">Composer Style</div>
          <div style="font-size: 12.5px; color: #a1a1aa; margin-bottom: 14px;">Customize the chat input frame without affecting keyboard shortcuts or attachments.</div>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
            ${Object.entries(INPUT_STYLES).map(([key, item]) => {
              const isSelected = key === st.inputStyle;
              const activeBubbleTh = THEMES[st.bubbleName] || mainTheme;
              const previewStickerStyle = activeBubbleTh.isOrnament
                ? 'top: -12px; right: 10px; width: 72px; height: 22px; background-position: center;'
                : 'top: -22px; right: 10px; width: 32px; height: 28px; background-position: bottom center;';
              const previewInnerBg = key === 'liquid'
                ? 'linear-gradient(160deg, rgba(255, 255, 255, 0.14) 0%, rgba(14, 20, 36, 0.36) 100%)'
                : key === 'glass'
                ? (activeBubbleTh.inputGlassBg || 'rgba(20, 15, 13, 0.45)')
                : (activeBubbleTh.inputCardBg || 'rgba(26, 18, 15, 0.92)');
              const previewOuterBg = key === 'liquid'
                ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.56) 0%, rgba(255, 255, 255, 0.12) 48%, rgba(186, 230, 253, 0.34) 100%)'
                : key === 'double_gold'
                ? 'linear-gradient(135deg, #f59e0b, #fbbf24)'
                : activeBubbleTh.frameBg;
              return `
                <div class="agy-input-card" data-style="${key}" style="border-radius: 16px; border: ${isSelected ? '1.5px solid rgba(255, 255, 255, 0.72)' : '1px solid rgba(255, 255, 255, 0.14)'}; background: ${isSelected ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.04)'}; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16); padding: 16px 18px; cursor: pointer; display: flex; flex-direction: column; gap: 12px; transition: border-color 0.15s ease, background-color 0.15s ease;">
                  <div class="agy-input-preview-outer" style="position: relative; margin-top: 8px; padding: ${key === 'liquid' ? '1px' : '1.5px'}; border-radius: ${key === 'liquid' ? '16px' : '10px'}; background: ${previewOuterBg};">
                    <div class="agy-input-preview-sticker" style="position: absolute; ${previewStickerStyle} background-image: url('${activeBubbleTh.sticker || ''}'); background-size: contain; background-repeat: no-repeat; display: ${key !== 'minimal' && key !== 'liquid' && activeBubbleTh.sticker ? 'block' : 'none'}; pointer-events: none;"></div>
                    <div class="agy-input-preview-inner" style="background: ${previewInnerBg}; border-radius: ${key === 'liquid' ? '15px' : '9px'}; padding: 8px 12px; font-size: 12px; color: #cbd5e1; display: flex; justify-content: space-between; align-items: center;">
                      <span>Ask anything, @ to mention...</span>
                      <span class="agy-input-preview-turbo" style="color: ${activeBubbleTh.primary}; font-size: 11px;">Send →</span>
                    </div>
                  </div>
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                      <div style="font-size: 13.5px; font-weight: 500; color: #e4e4e7;">${item.label}</div>
                      <div style="font-size: 11.5px; color: #a1a1aa;">${item.desc}</div>
                    </div>
                    <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div id="agy-presets-section"></div>
      </div>
    `;

    function updateInputPreviews(bName) {
      const activeTh = THEMES[bName] || THEMES[DEFAULT_THEME_KEY];
      container.querySelectorAll('.agy-input-card').forEach(card => {
        const key = card.dataset.style;
        const outer = card.querySelector('.agy-input-preview-outer');
        if (outer) {
          outer.style.background = key === 'liquid'
            ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.56) 0%, rgba(255, 255, 255, 0.12) 48%, rgba(186, 230, 253, 0.34) 100%)'
            : key === 'double_gold'
            ? 'linear-gradient(135deg, #f59e0b, #fbbf24)'
            : activeTh.frameBg;
        }
        const inner = card.querySelector('.agy-input-preview-inner');
        if (inner) {
          inner.style.background = key === 'liquid'
            ? 'linear-gradient(160deg, rgba(255, 255, 255, 0.14) 0%, rgba(14, 20, 36, 0.36) 100%)'
            : key === 'glass'
            ? (activeTh.inputGlassBg || 'rgba(20, 15, 13, 0.45)')
            : (activeTh.inputCardBg || 'rgba(26, 18, 15, 0.92)');
        }
        const sticker = card.querySelector('.agy-input-preview-sticker');
        if (sticker) {
          if (key !== 'minimal' && key !== 'liquid' && activeTh.sticker) {
            sticker.style.display = 'block';
            sticker.style.backgroundImage = `url('${activeTh.sticker}')`;
            if (activeTh.isOrnament) {
              sticker.style.top = '-12px';
              sticker.style.width = '72px';
              sticker.style.height = '22px';
              sticker.style.backgroundPosition = 'center';
            } else {
              sticker.style.top = '-22px';
              sticker.style.width = '32px';
              sticker.style.height = '28px';
              sticker.style.backgroundPosition = 'bottom center';
            }
          } else {
            sticker.style.display = 'none';
          }
        }
        const turbo = card.querySelector('.agy-input-preview-turbo');
        if (turbo) {
          turbo.style.color = activeTh.primary;
        }
      });
    }

    const slider = container.querySelector('#agy-dim-slider');
    const valLabel = container.querySelector('#agy-dim-val');
    slider.addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      valLabel.textContent = v + '%';
      applyTheme({ dimming: v }, { debounceSave: true });
    });

    const wpToggle = container.querySelector('#agy-wp-toggle');
    wpToggle.addEventListener('change', (e) => {
      applyTheme({ wpEnabled: e.target.checked });
    });

    const modeImgBtn = container.querySelector('#agy-mode-image');
    const modeVidBtn = container.querySelector('#agy-mode-video');
    const uploadStatus = container.querySelector('#agy-upload-status');
    function syncModeButtons(activeMode) {
      if (modeImgBtn) {
        modeImgBtn.style.background = activeMode === 'image' ? 'rgba(255,255,255,0.18)' : 'transparent';
        modeImgBtn.style.color = activeMode === 'image' ? '#ffffff' : '#a1a1aa';
        modeImgBtn.style.fontWeight = activeMode === 'image' ? '600' : '400';
      }
      if (modeVidBtn) {
        modeVidBtn.style.background = activeMode === 'video' ? 'rgba(255,255,255,0.18)' : 'transparent';
        modeVidBtn.style.color = activeMode === 'video' ? '#ffffff' : '#a1a1aa';
        modeVidBtn.style.fontWeight = activeMode === 'video' ? '600' : '400';
      }
    }
    if (modeImgBtn) {
      modeImgBtn.addEventListener('click', () => {
        applyTheme({ wpMode: 'image', wpEnabled: true });
        syncModeButtons('image');
        if (wpToggle) wpToggle.checked = true;
        if (uploadStatus) uploadStatus.textContent = '';
        renderPresetsSection();
      });
    }
    if (modeVidBtn) {
      modeVidBtn.addEventListener('click', () => {
        const curSt = getState();
        const curTh = THEMES[curSt.themeName] || {};
        const hasVid = Boolean(curSt.customVideo || curTh.wallpaperVideo);
        applyTheme({ wpMode: 'video', wpEnabled: true });
        syncModeButtons('video');
        if (wpToggle) wpToggle.checked = true;
        if (uploadStatus) {
          uploadStatus.textContent = hasVid ? '' : 'Hãy chọn Furina Live hoặc một Video đã lưu bên dưới';
        }
        renderPresetsSection();
      });
    }

    const liquidToggle = container.querySelector('#agy-liquid-toggle');
    if (liquidToggle) {
      liquidToggle.addEventListener('change', (e) => {
        applyTheme({ liquidGlass: e.target.checked });
      });
    }
    const refractSlider = container.querySelector('#agy-refract-slider');
    const refractVal = container.querySelector('#agy-refract-val');
    if (refractSlider) {
      refractSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (refractVal) refractVal.textContent = v + '%';
        applyTheme({ liquidRefraction: v }, { debounceSave: true });
      });
    }
    const bootToggle = container.querySelector('#agy-boot-toggle');
    if (bootToggle) {
      bootToggle.addEventListener('change', (e) => {
        applyTheme({ bootIntro: e.target.checked });
      });
    }
    const sketchToggle = container.querySelector('#agy-sketch-toggle');
    if (sketchToggle) {
      sketchToggle.addEventListener('change', (e) => {
        applyTheme({ sketchReveal: e.target.checked });
      });
    }
    const greetingToggle = container.querySelector('#agy-greeting-toggle');
    if (greetingToggle) {
      greetingToggle.addEventListener('change', (e) => {
        applyTheme({ tawaGreeting: e.target.checked });
      });
    }
    function closeHostModalsForPreview() {
      const bd = document.getElementById('agy-custom-theme-modal-backdrop');
      if (bd) bd.style.display = 'none';
      const settingsBox = document.querySelector('.settings-modal-container');
      if (settingsBox) {
        const sr = settingsBox.getBoundingClientRect();
        const closeBtn = Array.from(settingsBox.querySelectorAll('button')).find((b) => {
          const r = b.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.top - sr.top) < 64 && (sr.right - r.right) < 64;
        });
        if (closeBtn) {
          closeBtn.click();
        } else {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true }));
        }
      }
    }
    const replayBootBtn = container.querySelector('#agy-replay-boot-btn');
    if (replayBootBtn) {
      replayBootBtn.addEventListener('click', () => {
        closeHostModalsForPreview();
        mountBootSequence(true);
      });
    }
    const replayRevealBtn = container.querySelector('#agy-replay-reveal-btn');
    if (replayRevealBtn) {
      replayRevealBtn.addEventListener('click', () => {
        closeHostModalsForPreview();
        setTimeout(() => triggerSketchBloomReveal(false), 120);
      });
    }

    function compressWallpaperImageFile(file, maxDim = 2560) {
      if (!file || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
        return Promise.resolve(file);
      }
      const lowerName = String(file.name || '').toLowerCase();
      const lowerType = String(file.type || '').toLowerCase();
      if (lowerType === 'image/gif' || lowerType === 'image/svg+xml' || /\.(gif|svg)$/i.test(lowerName)) {
        return Promise.resolve(file);
      }
      return new Promise((resolve) => {
        const objUrl = URL.createObjectURL(file);
        const img = new Image();
        const cleanup = () => { try { URL.revokeObjectURL(objUrl); } catch (e) {} };
        img.onload = () => {
          try {
            const natW = img.naturalWidth || 0;
            const natH = img.naturalHeight || 0;
            const longest = Math.max(natW, natH);
            if (!longest || (longest <= maxDim && file.size <= 1.5 * 1024 * 1024)) {
              cleanup();
              resolve(file);
              return;
            }
            const scale = longest > maxDim ? (maxDim / longest) : 1;
            const targetW = Math.max(1, Math.round(natW * scale));
            const targetH = Math.max(1, Math.round(natH * scale));
            const canvas = document.createElement('canvas');
            canvas.width = targetW;
            canvas.height = targetH;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              cleanup();
              resolve(file);
              return;
            }
            ctx.drawImage(img, 0, 0, targetW, targetH);
            cleanup();
            if (typeof canvas.toBlob === 'function') {
              canvas.toBlob((blob) => {
                canvas.width = 0;
                canvas.height = 0;
                if (blob && blob.size > 0 && (longest > maxDim || blob.size < file.size)) {
                  const base = String(file.name || 'wallpaper').replace(/\.[^.]+$/, '');
                  resolve(new File([blob], `${base}.webp`, { type: 'image/webp' }));
                } else {
                  resolve(file);
                }
              }, 'image/webp', 0.88);
            } else {
              canvas.width = 0;
              canvas.height = 0;
              resolve(file);
            }
          } catch (e) {
            cleanup();
            resolve(file);
          }
        };
        img.onerror = () => {
          cleanup();
          resolve(file);
        };
        img.src = objUrl;
      });
    }

    async function uploadMediaToServer(file, fallbackName) {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (!base) return null;
      try {
        const resp = await fetch(`${base}/upload?name=${encodeURIComponent(file.name || fallbackName)}`, {
          method: 'POST',
          headers: { 'Content-Type': file.type || 'application/octet-stream' },
          body: file
        });
        if (resp.ok) {
          const info = await resp.json();
          if (info && info.url) return info;
        }
      } catch (err) {}
      return null;
    }

    function triggerRevealOnReady(kind) {
      if (!getState().sketchReveal) return;
      if (kind === 'video') {
        const vidEl = document.getElementById('agy-live-bg-video');
        if (vidEl) {
          const onReady = () => triggerSketchBloomReveal(false);
          if (vidEl.readyState >= 2) onReady();
          else vidEl.addEventListener('loadeddata', onReady, { once: true });
        }
      } else {
        const imgEl = document.getElementById('agy-live-bg-img');
        if (imgEl) {
          const onReady = () => triggerSketchBloomReveal(false);
          if (imgEl.complete) onReady();
          else imgEl.addEventListener('load', onReady, { once: true });
        }
      }
    }

    const wpUpload = container.querySelector('#agy-wp-upload');
    wpUpload.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const isVideo = (file.type && file.type.startsWith('video/')) || /\.(mp4|webm|mov|m4v)$/i.test(file.name || '');
      const kind = isVideo ? 'video' : 'image';
      if (uploadStatus) uploadStatus.textContent = isVideo ? 'Đang nạp video...' : 'Đang tối ưu & nạp ảnh nền...';

      const preparedFile = isVideo ? file : await compressWallpaperImageFile(file, 2560);
      const uploaded = await uploadMediaToServer(preparedFile, isVideo ? 'custom.mp4' : 'custom.webp');
      let mediaUrl = uploaded && uploaded.url ? uploaded.url : '';
      const displayName = (uploaded && uploaded.name) || preparedFile.name || (isVideo ? 'Custom Video' : 'Custom Image');

      if (!mediaUrl) {
        if (isVideo) {
          mediaUrl = URL.createObjectURL(preparedFile);
        } else {
          mediaUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => resolve('');
            reader.readAsDataURL(preparedFile);
          });
        }
      }

      wpUpload.value = '';
      if (!mediaUrl) {
        if (uploadStatus) uploadStatus.textContent = 'Không đọc được tệp đã chọn!';
        return;
      }

      const nextList = upsertSavedMedia(kind, {
        url: mediaUrl,
        name: displayName,
        addedAt: Date.now()
      });

      if (isVideo) {
        applyTheme({ wpMode: 'video', customVideo: mediaUrl, savedVideos: nextList, wpEnabled: true });
        syncModeButtons('video');
        if (uploadStatus) uploadStatus.textContent = uploaded && uploaded.duplicate ? 'Đã chọn lại video đã lưu!' : 'Đã lưu & cập nhật video nền!';
      } else {
        applyTheme({ wpMode: 'image', customWp: mediaUrl, savedImages: nextList, wpEnabled: true });
        syncModeButtons('image');
        if (uploadStatus) uploadStatus.textContent = uploaded && uploaded.duplicate ? 'Đã chọn lại ảnh đã lưu!' : 'Đã lưu & cập nhật ảnh nền!';
      }
      if (wpToggle) wpToggle.checked = true;
      renderPresetsSection();
      triggerRevealOnReady(kind);
    });

    const userAvUpload = container.querySelector('#agy-user-av-upload');
    const userAvPreview = container.querySelector('#agy-user-av-preview');
    const userAvClear = container.querySelector('#agy-user-av-clear');
    const agentAvUpload = container.querySelector('#agy-agent-av-upload');
    const agentAvPreview = container.querySelector('#agy-agent-av-preview');
    const agentAvClear = container.querySelector('#agy-agent-av-clear');

    function syncAvPreview(el, url, fallbackText) {
      if (!el) return;
      if (url) {
        el.style.backgroundImage = `url("${url}")`;
        el.style.backgroundSize = 'cover';
        el.style.backgroundPosition = 'center';
        el.textContent = '';
      } else {
        el.style.backgroundImage = 'none';
        el.textContent = fallbackText;
      }
    }

    if (userAvUpload) {
      userAvUpload.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressAvatarFile(file, (dataUrl) => {
          applyTheme({ userAvatar: dataUrl });
          syncAvPreview(userAvPreview, dataUrl, 'U');
        });
      });
    }
    if (userAvClear) {
      userAvClear.addEventListener('click', () => {
        applyTheme({ userAvatar: 'none' });
        syncAvPreview(userAvPreview, '', 'U');
      });
    }
    if (agentAvUpload) {
      agentAvUpload.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressAvatarFile(file, (dataUrl) => {
          applyTheme({ agentAvatar: dataUrl });
          syncAvPreview(agentAvPreview, dataUrl, 'AI');
        });
      });
    }
    if (agentAvClear) {
      agentAvClear.addEventListener('click', () => {
        applyTheme({ agentAvatar: 'none' });
        syncAvPreview(agentAvPreview, '', 'AI');
      });
    }

    const blurSlider = container.querySelector('#agy-blur-slider');
    const blurLabel = container.querySelector('#agy-blur-val');
    if (blurSlider) {
      blurSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (blurLabel) blurLabel.textContent = v + 'px';
        applyTheme({ glassBlur: v }, { debounceSave: true });
      });
    }

    const avSizeSlider = container.querySelector('#agy-av-size');
    const avSizeVal = container.querySelector('#agy-av-size-val');
    if (avSizeSlider) {
      avSizeSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (avSizeVal) avSizeVal.textContent = v + 'px';
        applyTheme({ avatarSize: v }, { debounceSave: true });
      });
    }

    const avRadSlider = container.querySelector('#agy-av-rad');
    const avRadVal = container.querySelector('#agy-av-rad-val');
    if (avRadSlider) {
      avRadSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (avRadVal) avRadVal.textContent = v + '%';
        if (userAvPreview) userAvPreview.style.borderRadius = v + '%';
        if (agentAvPreview) agentAvPreview.style.borderRadius = v + '%';
        applyTheme({ avatarRadius: v }, { debounceSave: true });
      });
    }

    const exportBtn = container.querySelector('#agy-export-btn');
    const importToggle = container.querySelector('#agy-import-toggle');
    const importBox = container.querySelector('#agy-import-box');
    const importText = container.querySelector('#agy-import-text');
    const importApply = container.querySelector('#agy-import-apply');
    const importMsg = container.querySelector('#agy-import-msg');

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const json = JSON.stringify(getState(), null, 2);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(json).then(() => {
            exportBtn.textContent = 'Copied ✓';
            setTimeout(() => { exportBtn.textContent = 'Export JSON'; }, 1500);
          }).catch(() => {
            if (importBox && importText) {
              importBox.style.display = 'flex';
              importText.value = json;
              importText.select();
            }
          });
        } else if (importBox && importText) {
          importBox.style.display = 'flex';
          importText.value = json;
          importText.select();
        }
      });
    }
    if (importToggle && importBox) {
      importToggle.addEventListener('click', () => {
        importBox.style.display = importBox.style.display === 'none' ? 'flex' : 'none';
        if (importMsg) importMsg.textContent = '';
      });
    }
    if (importApply && importText) {
      importApply.addEventListener('click', () => {
        try {
          const parsed = JSON.parse(importText.value.trim());
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('Config must be a JSON object');
          }
          const allowed = {};
          const keys = ['themeName', 'bubbleName', 'inputStyle', 'dimming', 'wpEnabled', 'wpMode', 'customWp', 'customVideo', 'savedImages', 'savedVideos', 'taskVoices', 'taskVoiceEnabled', 'taskVoiceVol', 'customGreetings', 'userAvatar', 'agentAvatar', 'glassBlur', 'avatarSize', 'avatarRadius', 'bootIntro', 'sketchReveal', 'tawaGreeting', 'liquidGlass', 'liquidRefraction'];
          keys.forEach((k) => {
            if (parsed[k] !== undefined) allowed[k] = parsed[k];
          });
          applyTheme(allowed);
          renderThemePanels(container);
        } catch (err) {
          if (importMsg) importMsg.textContent = 'Invalid JSON: ' + err.message;
        }
      });
    }

    const resetBtn = container.querySelector('#agy-reset-btn');
    resetBtn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_CUSTOM_WP);
      localStorage.removeItem(STORAGE_CUSTOM_VIDEO);
      localStorage.removeItem(STORAGE_WP_MODE);
      localStorage.removeItem(STORAGE_USER_AVATAR);
      localStorage.removeItem(STORAGE_AGENT_AVATAR);
      localStorage.removeItem(STORAGE_GLASS_BLUR);
      localStorage.removeItem(STORAGE_AVATAR_SIZE);
      localStorage.removeItem(STORAGE_AVATAR_RADIUS);
      localStorage.removeItem(STORAGE_THEME);
      localStorage.removeItem(STORAGE_BUBBLE);
      localStorage.removeItem(STORAGE_INPUT);
      localStorage.removeItem(STORAGE_DIMMING);
      localStorage.removeItem(STORAGE_WP_ENABLED);
      localStorage.removeItem(STORAGE_BOOT_INTRO);
      localStorage.removeItem(STORAGE_SKETCH_REVEAL);
      localStorage.removeItem(STORAGE_TAWA_GREETING);
      localStorage.removeItem(STORAGE_LIQUID_GLASS);
      localStorage.removeItem(STORAGE_LIQUID_REFRACT);
      localStorage.removeItem(STORAGE_TASK_VOICE_ENABLED);
      localStorage.removeItem(STORAGE_TASK_VOICE_VOL);
      localStorage.removeItem(STORAGE_CUSTOM_GREETINGS);
      const defTh = THEMES[DEFAULT_THEME_KEY] || {};
      const defMode = defTh.wallpaperVideo ? 'video' : 'image';
      const defLiquid = Boolean(defTh.liquidGlass);
      const defInput = defLiquid ? 'liquid' : 'sync';
      applyTheme({
        themeName: DEFAULT_THEME_KEY,
        bubbleName: DEFAULT_THEME_KEY,
        inputStyle: defInput,
        dimming: 69,
        wpEnabled: true,
        wpMode: defMode,
        customWp: '',
        customVideo: '',
        taskVoiceEnabled: true,
        taskVoiceVol: 85,
        customGreetings: [],
        userAvatar: '',
        agentAvatar: '',
        glassBlur: 3,
        avatarSize: 32,
        avatarRadius: 50,
        bootIntro: true,
        sketchReveal: true,
        tawaGreeting: true,
        liquidGlass: defLiquid,
        liquidRefraction: 68
      });
      syncModeButtons(defMode);
      if (liquidToggle) liquidToggle.checked = defLiquid;
      if (refractSlider) refractSlider.value = 68;
      if (refractVal) refractVal.textContent = '68%';
      if (bootToggle) bootToggle.checked = true;
      if (sketchToggle) sketchToggle.checked = true;
      if (greetingToggle) greetingToggle.checked = true;
      if (taskVoiceToggle) taskVoiceToggle.checked = true;
      if (taskVoiceVolSlider) taskVoiceVolSlider.value = 85;
      if (taskVoiceVolVal) taskVoiceVolVal.textContent = '85%';
      if (greetingLinesEl) greetingLinesEl.value = '';
      renderTaskVoiceList();
      window.__AGY_GREETING_NEED_FRESH__ = true;
      syncEmptyGreeting();
      if (uploadStatus) uploadStatus.textContent = '';
      syncAvPreview(userAvPreview, defTh.userAvatar || '', 'U');
      syncAvPreview(agentAvPreview, defTh.agentAvatar || '', 'AI');
      if (userAvPreview) userAvPreview.style.borderRadius = '50%';
      if (agentAvPreview) agentAvPreview.style.borderRadius = '50%';
      if (slider) slider.value = 69;
      if (valLabel) valLabel.textContent = '69%';
      if (blurSlider) blurSlider.value = 3;
      if (blurLabel) blurLabel.textContent = '3px';
      if (avSizeSlider) avSizeSlider.value = 32;
      if (avSizeVal) avSizeVal.textContent = '32px';
      if (avRadSlider) avRadSlider.value = 50;
      if (avRadVal) avRadVal.textContent = '50%';
      if (wpToggle) wpToggle.checked = true;

      renderPresetsSection();
      container.querySelectorAll('.agy-bubble-card').forEach(b => {
        const isSel = b.dataset.name === DEFAULT_THEME_KEY;
        b.style.border = isSel ? '1.5px solid rgba(255, 255, 255, 0.72)' : '1px solid rgba(255, 255, 255, 0.14)';
        b.style.background = isSel ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.04)';
        const slot = b.querySelector('.agy-card-check-slot');
        if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
      });
      container.querySelectorAll('.agy-input-card').forEach(c => {
        const isSel = c.dataset.style === defInput;
        c.style.border = isSel ? '1.5px solid rgba(255, 255, 255, 0.72)' : '1px solid rgba(255, 255, 255, 0.14)';
        c.style.background = isSel ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.04)';
        const slot = c.querySelector('.agy-card-check-slot');
        if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
      });
      updateInputPreviews(DEFAULT_THEME_KEY);
    });

    const taskVoiceToggle = container.querySelector('#agy-task-voice-toggle');
    const customVgToggle = container.querySelector('#agy-custom-vg-toggle');
    const customVgBox = container.querySelector('#agy-custom-vg-box');
    const taskVoiceUpload = container.querySelector('#agy-task-voice-upload');
    const taskVoiceTestBtn = container.querySelector('#agy-task-voice-test');
    const taskVoiceVolSlider = container.querySelector('#agy-task-voice-vol');
    const taskVoiceVolVal = container.querySelector('#agy-task-voice-vol-val');
    const taskVoiceListEl = container.querySelector('#agy-task-voice-list');
    const greetingLinesEl = container.querySelector('#agy-greeting-lines');
    const greetingSaveBtn = container.querySelector('#agy-greeting-save');
    const greetingResetBtn = container.querySelector('#agy-greeting-reset');
    const greetingMsgEl = container.querySelector('#agy-greeting-msg');

    function renderTaskVoiceList() {
      if (!taskVoiceListEl) return;
      const voices = getMediaLibrary('audio');
      if (voices.length === 0) {
        taskVoiceListEl.innerHTML = `<div style="font-size: 11.5px; color: #71717a; padding: 6px 2px;">Chưa có file voice nào. Bấm "Thêm Voice" để nạp 1 hoặc nhiều file .mp3/.wav/.ogg/.m4a.</div>`;
        return;
      }
      taskVoiceListEl.innerHTML = voices.map((v, idx) => `
        <div style="display: flex; align-items: center; gap: 6px; padding: 4px 8px; border-radius: 7px; border: 1px solid rgba(255,255,255,0.10); background: rgba(255,255,255,0.03);">
          <span style="font-size: 10.5px; color: #93c5fd; min-width: 16px;">#${idx + 1}</span>
          <span style="flex: 1; font-size: 11.5px; color: #e4e4e7; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(v.name)}">${escapeHtml(v.name)}</span>
          <button type="button" class="agy-tv-play-btn" data-url="${escapeHtml(v.url)}" title="Nghe thử" style="padding: 2px 6px; border-radius: 5px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); color: #e4e4e7; font-size: 10.5px; cursor: pointer;">▶</button>
          <button type="button" class="agy-tv-del-btn" data-url="${escapeHtml(v.url)}" title="Xóa voice" style="padding: 2px 6px; border-radius: 5px; background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.28); color: #fca5a5; font-size: 10.5px; cursor: pointer;">✕</button>
        </div>
      `).join('');

      taskVoiceListEl.querySelectorAll('.agy-tv-play-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const url = btn.dataset.url || '';
          if (url) playOneShotTaskAudio(url, getState().taskVoiceVol);
        });
      });
      taskVoiceListEl.querySelectorAll('.agy-tv-del-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const url = btn.dataset.url || '';
          if (url) deleteSavedMediaItem('audio', url);
        });
      });
    }

    if (taskVoiceToggle) {
      taskVoiceToggle.addEventListener('change', (e) => {
        applyTheme({ taskVoiceEnabled: e.target.checked });
      });
    }
    if (taskVoiceVolSlider) {
      taskVoiceVolSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (taskVoiceVolVal) taskVoiceVolVal.textContent = v + '%';
        applyTheme({ taskVoiceVol: v }, { debounceSave: true });
      });
    }
    if (taskVoiceTestBtn) {
      taskVoiceTestBtn.addEventListener('click', () => {
        playRandomTaskVoice(true);
      });
    }
    if (taskVoiceUpload) {
      taskVoiceUpload.addEventListener('change', async (e) => {
        const files = Array.from((e.target && e.target.files) || []);
        if (files.length === 0) return;
        if (uploadStatus) uploadStatus.textContent = `Đang nạp ${files.length} voice...`;
        let nextVoices = getMediaLibrary('audio');
        for (const file of files) {
          const uploaded = await uploadMediaToServer(file, 'task_voice.mp3');
          let mediaUrl = uploaded && uploaded.url ? uploaded.url : '';
          const displayName = (uploaded && uploaded.name) || file.name || 'Task Voice';
          if (!mediaUrl) {
            mediaUrl = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result || ''));
              reader.onerror = () => resolve('');
              reader.readAsDataURL(file);
            });
          }
          if (mediaUrl) {
            nextVoices = upsertSavedMedia('audio', { url: mediaUrl, name: displayName, addedAt: Date.now() });
          }
        }
        taskVoiceUpload.value = '';
        applyTheme({ taskVoices: nextVoices, taskVoiceEnabled: true });
        if (taskVoiceToggle) taskVoiceToggle.checked = true;
        if (uploadStatus) uploadStatus.textContent = `Đã thêm ${files.length} voice (${nextVoices.length} tổng)!`;
        renderTaskVoiceList();
      });
    }

    if (customVgToggle && customVgBox) {
      customVgToggle.addEventListener('click', () => {
        const isHidden = customVgBox.style.display === 'none';
        customVgBox.style.display = isHidden ? 'grid' : 'none';
        customVgToggle.textContent = isHidden ? 'Tùy chỉnh Voice & Câu chào ▴' : 'Tùy chỉnh Voice & Câu chào ▾';
      });
    }
    if (greetingSaveBtn && greetingLinesEl) {
      greetingSaveBtn.addEventListener('click', () => {
        const lines = normalizeGreetingLines(greetingLinesEl.value.split(/\r?\n/));
        applyTheme({ customGreetings: lines, tawaGreeting: true });
        if (greetingToggle) greetingToggle.checked = true;
        window.__AGY_GREETING_NEED_FRESH__ = true;
        syncEmptyGreeting();
        if (greetingMsgEl) {
          greetingMsgEl.textContent = lines.length > 0 ? `Đã lưu (${lines.length} câu)` : 'Đã xóa câu chào custom';
          setTimeout(() => { if (greetingMsgEl) greetingMsgEl.textContent = ''; }, 2000);
        }
      });
    }
    if (greetingResetBtn && greetingLinesEl) {
      greetingResetBtn.addEventListener('click', () => {
        greetingLinesEl.value = '';
        applyTheme({ customGreetings: [] });
        window.__AGY_GREETING_NEED_FRESH__ = true;
        syncEmptyGreeting();
        if (greetingMsgEl) {
          greetingMsgEl.textContent = 'Đã xóa danh sách câu chào';
          setTimeout(() => { if (greetingMsgEl) greetingMsgEl.textContent = ''; }, 2000);
        }
      });
    }

    async function deleteSavedMediaItem(kind, targetUrl) {
      const isVideo = kind === 'video';
      const isAudio = kind === 'audio';
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (base && canonicalMediaKey(targetUrl).startsWith('user_media/')) {
        try {
          const resp = await fetch(`${base}/delete_media`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: targetUrl })
          });
          if (resp.ok) {
            const info = await resp.json();
            if (info && info.media) {
              window.__AGY_USER_MEDIA__ = info.media;
            }
          }
        } catch (err) {}
      }

      const nextList = removeSavedMediaFromStore(kind, targetUrl);
      const curSt = getState();
      const patch = isVideo ? { savedVideos: nextList } : (isAudio ? { taskVoices: nextList } : { savedImages: nextList });
      if (isVideo && isSameMediaUrl(curSt.customVideo, targetUrl)) {
        patch.customVideo = '';
      } else if (!isVideo && !isAudio && isSameMediaUrl(curSt.customWp, targetUrl)) {
        patch.customWp = '';
      }
      applyTheme(patch);
      if (uploadStatus) {
        uploadStatus.textContent = isVideo ? 'Đã xóa video khỏi thư viện!' : (isAudio ? 'Đã xóa voice khỏi danh sách!' : 'Đã xóa ảnh khỏi thư viện!');
      }
      if (isAudio) {
        renderTaskVoiceList();
      } else {
        renderPresetsSection();
      }
    }

    function renderPresetsSection() {
      const host = container.querySelector('#agy-presets-section');
      if (!host) return;
      const curSt = getState();
      const isVideoTab = curSt.wpMode === 'video';
      const builtInKeys = THEME_KEYS.filter((name) => {
        const th = THEMES[name] || {};
        const isLive = Boolean(th.wallpaperVideo || th.mediaType === 'video');
        return isVideoTab ? isLive : !isLive;
      });
      const savedItems = getMediaLibrary(isVideoTab ? 'video' : 'image');
      const totalCount = builtInKeys.length + savedItems.length;

      const headerBadge = document.getElementById('agy-custom-theme-badge');
      if (headerBadge) {
        headerBadge.textContent = `${totalCount} ${isVideoTab ? 'Video' : 'Ảnh'}`;
      }

      const builtInHtml = builtInKeys.map((name) => {
        const th = THEMES[name];
        const activeCustom = isVideoTab ? curSt.customVideo : curSt.customWp;
        const isSelected = name === curSt.themeName && !activeCustom;
        const wpThumb = resolveMediaUrl(th.wallpaper);
        const thumbBg = wpThumb
          ? `linear-gradient(180deg, rgba(0,0,0,0.15), rgba(14,12,12,0.85)), url('${sanitizeCssUrl(wpThumb)}')`
          : (th.pureBg || th.bg);
        const thumbOrnamentStyle = th.isOrnament
          ? 'right: 10px; bottom: 8px; width: 76px; height: 24px; background-position: center;'
          : 'right: 12px; bottom: 4px; width: 42px; height: 38px; background-position: bottom center;';
        return `
          <div class="agy-preset-card" data-name="${escapeHtml(name)}" style="border-radius: 16px; border: ${isSelected ? '1.5px solid rgba(255, 255, 255, 0.72)' : '1px solid rgba(255, 255, 255, 0.14)'}; background: rgba(255, 255, 255, 0.05); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14); overflow: hidden; cursor: pointer; display: flex; flex-direction: column; transition: border-color 0.15s ease;">
            <div style="height: 68px; width: 100%; background-image: ${thumbBg}; background-size: cover; background-position: ${th.bgPosition || 'center'}; position: relative; display: flex; align-items: flex-end; padding: 8px 14px;">
              ${th.sticker ? `<div style="position: absolute; ${thumbOrnamentStyle} background-image: url('${th.sticker}'); background-size: contain; background-repeat: no-repeat; pointer-events: none;"></div>` : ''}
              <span style="font-size: 13.5px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.7);">${escapeHtml(name)}</span>
            </div>
            <div style="padding: 10px 14px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 12px; color: #a1a1aa;">${escapeHtml(th.concept || '')}</span>
              <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
            </div>
          </div>
        `;
      }).join('');

      const savedHtml = savedItems.map((item) => {
        const resolvedUrl = resolveMediaUrl(item.url);
        const isSelected = isVideoTab
          ? isSameMediaUrl(curSt.customVideo, item.url)
          : isSameMediaUrl(curSt.customWp, item.url);
        const displayName = item.name || deriveMediaName(item.url, isVideoTab ? 'Saved Video' : 'Saved Image');
        const deleteBtnHtml = `
          <button type="button" class="agy-saved-delete-btn" data-url="${escapeHtml(item.url)}" title="Xóa khỏi thư viện" style="position: absolute; top: 8px; right: 8px; z-index: 4; width: 24px; height: 24px; border-radius: 9999px; border: 1px solid rgba(255, 255, 255, 0.22); background: rgba(10, 12, 18, 0.72); color: #fca5a5; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; transition: background-color 0.15s ease, border-color 0.15s ease;">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>
          </button>
        `;
        const previewInner = isVideoTab
          ? `
            <video class="agy-saved-vid-thumb" src="${escapeHtml(resolvedUrl)}#t=0.5" muted loop playsinline preload="metadata" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none;"></video>
            <div style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,12,12,0.86)); pointer-events: none;"></div>
            <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; letter-spacing: 0.4px; padding: 2px 6px; border-radius: 9999px; background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(56, 189, 248, 0.35); color: #bae6fd;">VIDEO</span>
          `
          : `
            <div style="position: absolute; inset: 0; background-image: linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,12,12,0.86)), url('${sanitizeCssUrl(resolvedUrl)}'); background-size: cover; background-position: center; pointer-events: none;"></div>
            <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; letter-spacing: 0.4px; padding: 2px 6px; border-radius: 9999px; background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(251, 191, 36, 0.35); color: #fde68a;">ẢNH</span>
          `;

        return `
          <div class="agy-saved-media-card" data-url="${escapeHtml(item.url)}" data-kind="${isVideoTab ? 'video' : 'image'}" style="border-radius: 16px; border: ${isSelected ? '1.5px solid rgba(255, 255, 255, 0.72)' : '1px solid rgba(255, 255, 255, 0.14)'}; background: rgba(255, 255, 255, 0.05); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14); overflow: hidden; cursor: pointer; display: flex; flex-direction: column; transition: border-color 0.15s ease;">
            <div style="height: 68px; width: 100%; position: relative; display: flex; align-items: flex-end; padding: 8px 14px; background: rgba(18, 20, 28, 0.9);">
              ${previewInner}
              ${deleteBtnHtml}
              <span style="position: relative; z-index: 3; font-size: 13px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.85); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%;">${escapeHtml(displayName)}</span>
            </div>
            <div style="padding: 10px 14px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 12px; color: #a1a1aa;">${isVideoTab ? 'Video đã lưu' : 'Ảnh tĩnh đã lưu'}</span>
              <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
            </div>
          </div>
        `;
      }).join('');

      host.innerHTML = `
        <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-bottom: 4px;">Theme Presets — ${isVideoTab ? 'Video động' : 'Ảnh tĩnh'} (${totalCount})</div>
        <div style="font-size: 12.5px; color: #a1a1aa; margin-bottom: 14px;">${isVideoTab ? 'Live wallpaper mặc định & toàn bộ video nền bạn đã từng chọn.' : 'Preset tĩnh mặc định & toàn bộ ảnh nền bạn đã từng chọn.'}</div>
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
          ${builtInHtml}
          ${savedHtml}
        </div>
      `;

      host.querySelectorAll('.agy-preset-card').forEach((card) => {
        card.addEventListener('click', () => {
          const name = card.dataset.name;
          const matchedPack = availablePacks.find((p) => p.config.themeName === name);
          if (matchedPack) {
            applyTheme({ ...matchedPack.config });
            renderThemePanels(container, matchedPack.name, activeCat);
            return;
          }
          const th = THEMES[name] || {};
          const nextLiquid = Boolean(th.liquidGlass);
          const nextInput = th.skin ? 'minimal' : (nextLiquid ? 'liquid' : 'sync');
          if (isVideoTab) {
            applyTheme({ themeName: name, bubbleName: name, inputStyle: nextInput, liquidGlass: nextLiquid, customVideo: '', wpMode: 'video', wpEnabled: true });
          } else {
            applyTheme({ themeName: name, bubbleName: name, inputStyle: nextInput, liquidGlass: nextLiquid, customWp: '', wpMode: 'image', wpEnabled: true });
          }
          if (wpToggle) wpToggle.checked = true;
          if (liquidToggle) liquidToggle.checked = nextLiquid;
          if (uploadStatus) uploadStatus.textContent = '';

          container.querySelectorAll('.agy-bubble-card').forEach((b) => {
            const isSel = b.dataset.name === name;
            b.style.border = isSel ? '1.5px solid rgba(255, 255, 255, 0.72)' : '1px solid rgba(255, 255, 255, 0.14)';
            b.style.background = isSel ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.04)';
            const slot = b.querySelector('.agy-card-check-slot');
            if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
          });
          container.querySelectorAll('.agy-input-card').forEach((c) => {
            const isSel = c.dataset.style === nextInput;
            c.style.border = isSel ? '1.5px solid rgba(255, 255, 255, 0.72)' : '1px solid rgba(255, 255, 255, 0.14)';
            c.style.background = isSel ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.04)';
            const slot = c.querySelector('.agy-card-check-slot');
            if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
          });

          updateInputPreviews(name);
          renderPresetsSection();
        });
      });

      host.querySelectorAll('.agy-saved-media-card').forEach((card) => {
        const vidThumb = card.querySelector('.agy-saved-vid-thumb');
        if (vidThumb) {
          card.addEventListener('mouseenter', () => {
            vidThumb.play().catch(() => {});
          });
          card.addEventListener('mouseleave', () => {
            vidThumb.pause();
          });
        }
        card.addEventListener('click', () => {
          const url = card.dataset.url || '';
          const kind = card.dataset.kind || 'image';
          if (!url) return;
          if (kind === 'video') {
            applyTheme({ wpMode: 'video', customVideo: url, wpEnabled: true });
            syncModeButtons('video');
            if (uploadStatus) uploadStatus.textContent = '';
          } else {
            applyTheme({ wpMode: 'image', customWp: url, wpEnabled: true });
            syncModeButtons('image');
            if (uploadStatus) uploadStatus.textContent = '';
          }
          if (wpToggle) wpToggle.checked = true;
          renderPresetsSection();
          triggerRevealOnReady(kind);
        });
      });

      host.querySelectorAll('.agy-saved-delete-btn').forEach((btn) => {
        btn.addEventListener('mouseenter', () => {
          btn.style.background = 'rgba(220, 38, 38, 0.85)';
          btn.style.borderColor = 'rgba(248, 113, 113, 0.9)';
          btn.style.color = '#ffffff';
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.background = 'rgba(10, 12, 18, 0.72)';
          btn.style.borderColor = 'rgba(255, 255, 255, 0.22)';
          btn.style.color = '#fca5a5';
        });
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          const url = btn.dataset.url || '';
          if (!url) return;
          deleteSavedMediaItem(isVideoTab ? 'video' : 'image', url);
        });
      });
    }

    renderPresetsSection();
    renderTaskVoiceList();

    (async () => {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (!base) return;
      try {
        const resp = await fetch(`${base}/user_media_list`);
        if (!resp.ok) return;
        const info = await resp.json();
        if (info && info.ok) {
          window.__AGY_USER_MEDIA__ = {
            images: Array.isArray(info.images) ? info.images : [],
            videos: Array.isArray(info.videos) ? info.videos : [],
            audios: Array.isArray(info.audios) ? info.audios : []
          };
          if (document.body.contains(container)) {
            renderPresetsSection();
            renderTaskVoiceList();
          }
        }
      } catch (err) {}
    })();

    container.querySelectorAll('.agy-bubble-card').forEach(card => {
      card.addEventListener('click', () => {
        const name = card.dataset.name;
        applyTheme({ bubbleName: name });

        container.querySelectorAll('.agy-bubble-card').forEach(b => {
          const isSel = b.dataset.name === name;
          b.style.border = isSel ? '1.5px solid rgba(255, 255, 255, 0.72)' : '1px solid rgba(255, 255, 255, 0.14)';
          b.style.background = isSel ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.04)';
          const slot = b.querySelector('.agy-card-check-slot');
          if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
        });

        updateInputPreviews(name);
      });
    });

    container.querySelectorAll('.agy-pack-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        renderThemePanels(container, '', btn.dataset.cat || 'all');
      });
    });

    container.querySelectorAll('.agy-style-pack-card').forEach(card => {
      card.addEventListener('click', () => {
        const pack = availablePacks.find(p => p.id === card.dataset.packId);
        if (!pack) return;
        applyTheme({ ...pack.config });
        renderThemePanels(container, pack.name, activeCat);
        const statusEl = container.querySelector('#agy-style-pack-status');
        if (statusEl) {
          setTimeout(() => {
            if (document.body.contains(statusEl)) statusEl.textContent = '';
          }, 2500);
        }
      });
    });

    const nextScrollEl = container.querySelector('#agy-theme-scroll-container');
    if (nextScrollEl && prevScrollTop > 0) {
      nextScrollEl.scrollTop = prevScrollTop;
    }

    container.querySelectorAll('.agy-input-card').forEach(card => {
      card.addEventListener('click', () => {
        const styleKey = card.dataset.style;
        applyTheme({ inputStyle: styleKey });

        container.querySelectorAll('.agy-input-card').forEach(c => {
          const isSel = c.dataset.style === styleKey;
          c.style.border = isSel ? '1.5px solid rgba(255, 255, 255, 0.72)' : '1px solid rgba(255, 255, 255, 0.14)';
          c.style.background = isSel ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.04)';
          const slot = c.querySelector('.agy-card-check-slot');
          if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
        });
      });
    });
  }

  return openCustomThemeModal();
};
