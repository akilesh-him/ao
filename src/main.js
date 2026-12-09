import './style.css';

const intro = document.querySelector('#intro');
const story = document.querySelector('#story');
const openHeart = document.querySelector('#open-heart');
const heartShape = openHeart.querySelector('.heart-shape');
const discordDisplayName = document.querySelector('#discord-display-name');
const discordUsername = document.querySelector('#discord-username');
const discordAvatar = document.querySelector('#discord-avatar');
const discordAvatarFallback = document.querySelector('#discord-avatar-fallback');
const discordAvatarDecoration = document.querySelector('#discord-avatar-decoration');
const discordNameplate = document.querySelector('#discord-nameplate');
const discordNameplateWrap = document.querySelector('#discord-nameplate-wrap');
const discordServerTag = document.querySelector('#discord-server-tag');
const discordProfileNote = document.querySelector('#discord-profile-note');
const lanyardUserId = '1090428415594733578';

openHeart.addEventListener('click', () => {
  const zoomScale = Math.max(
    window.innerWidth / heartShape.offsetWidth,
    window.innerHeight / heartShape.offsetHeight,
  ) * 1.12;
  heartShape.style.setProperty('--heart-zoom-scale', String(zoomScale));
  openHeart.disabled = true;
  openHeart.classList.add('is-opening');
  intro.classList.add('is-opening');
  openHeart.setAttribute('aria-expanded', 'true');

  window.setTimeout(() => {
    intro.hidden = true;
    story.hidden = false;
    story.classList.add('is-visible');
    story.querySelector('#story-title').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 6200);
});

function setProfileImage(image, url, onLoad) {
  image.addEventListener('load', onLoad, { once: true });
  image.addEventListener('error', () => {
    image.hidden = true;
    console.warn('A Discord profile image could not be loaded:', url);
  }, { once: true });
  image.src = url;
}

function getNameplateUrl(asset) {
  if (typeof asset !== 'string') return null;
  const path = asset.split('/').filter(Boolean);
  if (path[0] !== 'nameplates' || path.length < 2) return null;
  if (path.some((part) => !/^[a-z0-9_-]+$/i.test(part))) return null;

  return `https://cdn.discordapp.com/assets/collectibles/${path.map(encodeURIComponent).join('/')}/static.png`;
}

async function updateDiscordProfile() {
  try {
    const response = await fetch(`https://api.lanyard.rest/v1/users/${lanyardUserId}`);
    if (!response.ok) {
      throw new Error(`Lanyard request failed (${response.status})`);
    }

    const result = await response.json();
    const user = result.data?.discord_user;
    if (!result.success || !user || user.id !== lanyardUserId) {
      throw new Error('Lanyard did not return the expected Discord profile');
    }

    discordDisplayName.textContent = user.display_name || user.global_name || user.username || 'Anjali';
    discordUsername.textContent = user.username ? `@${user.username}` : 'Discord profile';

    if (user.avatar) {
      const extension = user.avatar.startsWith('a_') ? 'gif' : 'png';
      const avatarUrl = `https://cdn.discordapp.com/avatars/${lanyardUserId}/${encodeURIComponent(user.avatar)}.${extension}?size=256`;
      setProfileImage(discordAvatar, avatarUrl, () => {
        discordAvatarFallback.hidden = true;
        discordAvatar.hidden = false;
      });
    }

    const decoration = user.avatar_decoration_data?.asset;
    if (typeof decoration === 'string' && /^a_[\da-f]+$/i.test(decoration)) {
      const decorationUrl = `https://cdn.discordapp.com/avatar-decoration-presets/${encodeURIComponent(decoration)}.png?size=256&passthrough=true`;
      setProfileImage(discordAvatarDecoration, decorationUrl, () => {
        discordAvatarDecoration.hidden = false;
      });
    }

    const nameplateUrl = getNameplateUrl(user.collectibles?.nameplate?.asset);
    if (nameplateUrl) {
      setProfileImage(discordNameplate, nameplateUrl, () => {
        discordNameplateWrap.hidden = false;
      });
    }

    const serverTag = user.primary_guild?.tag;
    if (typeof serverTag === 'string' && serverTag.length > 0) {
      discordServerTag.textContent = serverTag;
      discordServerTag.hidden = false;
    }
  } catch (error) {
    discordUsername.textContent = 'Discord profile details unavailable';
    discordProfileNote.textContent = 'Couldn’t load the profile right now. Try refreshing in a little while.';
    discordProfileNote.hidden = false;
    console.warn('Could not load the Discord profile from Lanyard:', error);
  } finally {
    window.setTimeout(updateDiscordProfile, 15 * 60_000);
  }
}

updateDiscordProfile();
