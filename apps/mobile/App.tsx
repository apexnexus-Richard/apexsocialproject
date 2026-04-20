import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  brand,
  channels,
  dailyDrops,
  featuredPrizeEvent,
  inboxThreads,
  leaderboard,
  quickMatchSamples,
  tournaments,
} from "rivv-core";
import {
  API_BASE_URL,
} from "./src/config";
import {
  completeVerification,
  getSession,
  getVerificationStatus,
  login,
  register,
  startVerification,
  type MobileUser,
  type VerificationResponse,
  updateProfile,
} from "./src/api";
import { clearToken, readToken, writeToken } from "./src/session-store";

type TabKey = "Match" | "Tournaments" | "Inbox" | "Profile";
type AuthMode = "register" | "login";

type AuthForm = {
  email: string;
  password: string;
  displayName: string;
  handle: string;
  cityRegion: string;
};

type ProfileDraft = {
  displayName: string;
  cityRegion: string;
  bio: string;
  interests: string;
  languages: string;
  creatorRoles: string;
  expertiseTags: string;
};

const tabs: TabKey[] = ["Match", "Tournaments", "Inbox", "Profile"];
const ageBands = ["18-20", "21-24", "25-28", "29+"];

const emptyAuthForm: AuthForm = {
  email: "",
  password: "",
  displayName: "",
  handle: "",
  cityRegion: "",
};

const emptyProfileDraft: ProfileDraft = {
  displayName: "",
  cityRegion: "",
  bio: "",
  interests: "",
  languages: "",
  creatorRoles: "",
  expertiseTags: "",
};

function toDraft(user: MobileUser): ProfileDraft {
  return {
    displayName: user.displayName,
    cityRegion: user.cityRegion,
    bio: user.bio,
    interests: user.interests.join(", "),
    languages: user.languages.join(", "),
    creatorRoles: user.creatorRoles.join(", "),
    expertiseTags: user.expertiseTags.join(", "),
  };
}

function splitTags(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("Match");
  const [selectedChannel, setSelectedChannel] = useState(channels[0].slug);
  const [selectedTopic, setSelectedTopic] = useState(channels[0].topics[0]);
  const [matchIndex, setMatchIndex] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(90);
  const [showIntro, setShowIntro] = useState(true);

  const [authMode, setAuthMode] = useState<AuthMode>("register");
  const [authForm, setAuthForm] = useState<AuthForm>(emptyAuthForm);
  const [profileDraft, setProfileDraft] = useState<ProfileDraft>(emptyProfileDraft);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<MobileUser | null>(null);
  const [verificationInfo, setVerificationInfo] = useState<VerificationResponse["verification"] | null>(null);
  const [selectedAgeBand, setSelectedAgeBand] = useState(ageBands[1]);

  const [bootstrapping, setBootstrapping] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const activeChannel = channels.find((channel) => channel.slug === selectedChannel) ?? channels[0];
  const activeMatch = quickMatchSamples[matchIndex % quickMatchSamples.length];
  const liveUnlocked = user?.verificationStatus === "verified";

  const verificationSummary = useMemo(() => {
    if (!user) {
      return "Sign in to begin onboarding.";
    }

    if (user.verificationStatus === "verified") {
      return "Age and ID verified. Live rooms are unlocked.";
    }

    if (user.verificationStatus === "pending") {
      return "Verification is in progress. Complete the provider step to unlock live.";
    }

    return "Browse is open, but QuickMatch and tournaments stay locked until verification passes.";
  }, [user]);

  useEffect(() => {
    setSelectedTopic(activeChannel.topics[0]);
  }, [activeChannel]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((current) => (current <= 1 ? 90 : current - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    void restoreSession();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileDraft(toDraft(user));
    }
  }, [user]);

  async function restoreSession() {
    try {
      const storedToken = await readToken();

      if (!storedToken) {
        return;
      }

      const session = await getSession(storedToken);
      setToken(storedToken);
      setUser(session.user);

      const verification = await getVerificationStatus(storedToken);
      setVerificationInfo(verification.verification);
    } catch {
      await clearToken();
      setToken(null);
      setUser(null);
      setVerificationInfo(null);
    } finally {
      setBootstrapping(false);
    }
  }

  async function handleAuthSubmit() {
    setAuthLoading(true);
    setErrorMessage(null);
    setInfoMessage(null);

    try {
      const response =
        authMode === "register"
          ? await register({
              email: authForm.email.trim(),
              password: authForm.password,
              displayName: authForm.displayName.trim(),
              handle: authForm.handle.trim(),
              cityRegion: authForm.cityRegion.trim(),
            })
          : await login({
              email: authForm.email.trim(),
              password: authForm.password,
            });

      await writeToken(response.token);
      setToken(response.token);
      setUser(response.user);
      setVerificationInfo({
        status: response.user.verificationStatus,
        provider: response.user.verificationProvider,
        inquiryId: response.user.verificationInquiryId,
        startedAt: response.user.verificationStartedAt,
        verifiedAt: response.user.verifiedAt,
      });
      setShowIntro(true);
      setInfoMessage(authMode === "register" ? "Account created. Next up: complete your profile and verify." : "Signed in.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to finish authentication.");
    } finally {
      setAuthLoading(false);
      setBootstrapping(false);
    }
  }

  async function handleLogout() {
    await clearToken();
    setToken(null);
    setUser(null);
    setVerificationInfo(null);
    setProfileDraft(emptyProfileDraft);
    setShowIntro(true);
    setInfoMessage("Signed out.");
  }

  async function handleSaveProfile() {
    if (!token || !user) {
      return;
    }

    setProfileSaving(true);
    setErrorMessage(null);
    setInfoMessage(null);

    try {
      const response = await updateProfile(token, {
        displayName: profileDraft.displayName.trim(),
        cityRegion: profileDraft.cityRegion.trim(),
        bio: profileDraft.bio.trim(),
        interests: splitTags(profileDraft.interests),
        languages: splitTags(profileDraft.languages),
        creatorRoles: splitTags(profileDraft.creatorRoles),
        expertiseTags: splitTags(profileDraft.expertiseTags),
      });

      setUser(response.user);
      setInfoMessage("Profile saved.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Profile save failed.");
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleStartVerification() {
    if (!token || !user) {
      return;
    }

    setVerificationLoading(true);
    setErrorMessage(null);
    setInfoMessage(null);

    try {
      const response = await startVerification(token);
      setVerificationInfo(response.verification);

      const refreshedSession = await getSession(token);
      setUser(refreshedSession.user);

      if (response.verification.mode === "hosted_link" && response.verification.launchUrl) {
        setInfoMessage(`Verification started with ${response.verification.provider}. Open the provider link to continue.`);
      } else {
        setInfoMessage("Mock verification started. Complete the simulated approval to unlock live.");
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to start verification.");
    } finally {
      setVerificationLoading(false);
    }
  }

  async function handleCompleteVerification() {
    if (!token) {
      return;
    }

    setVerificationLoading(true);
    setErrorMessage(null);
    setInfoMessage(null);

    try {
      const response = await completeVerification(token, selectedAgeBand);
      setUser(response.user);
      setVerificationInfo({
        status: response.user.verificationStatus,
        provider: response.user.verificationProvider,
        inquiryId: response.user.verificationInquiryId,
        startedAt: response.user.verificationStartedAt,
        verifiedAt: response.user.verifiedAt,
      });
      setInfoMessage("Verification completed. Live rooms are unlocked.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to complete verification.");
    } finally {
      setVerificationLoading(false);
    }
  }

  function cycleMatch() {
    setMatchIndex((current) => current + 1);
    setSecondsRemaining(90);
  }

  function renderBanner() {
    if (errorMessage) {
      return (
        <View style={[styles.banner, styles.errorBanner]}>
          <Text style={styles.bannerText}>{errorMessage}</Text>
        </View>
      );
    }

    if (infoMessage) {
      return (
        <View style={[styles.banner, styles.infoBanner]}>
          <Text style={styles.bannerText}>{infoMessage}</Text>
        </View>
      );
    }

    return null;
  }

  function renderBootstrapping() {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator color="#D9FF3F" size="large" />
        <Text style={styles.loadingTitle}>Restoring your RIVV session</Text>
        <Text style={styles.loadingCopy}>Checking saved auth, profile state, and verification status.</Text>
      </View>
    );
  }

  function renderAuthScreen() {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.authScreen}>
        <Text style={styles.logo}>{brand.name}</Text>
        <Text style={styles.authTitle}>Build your account before you hit the live queue.</Text>
        <Text style={styles.authCopy}>
          Sprint 2 now uses the real API for auth, profile state, and verification. This screen creates or restores the
          account the rest of the app uses.
        </Text>
        {renderBanner()}
        <View style={styles.modeRow}>
          <ModeButton label="Create account" active={authMode === "register"} onPress={() => setAuthMode("register")} />
          <ModeButton label="Sign in" active={authMode === "login"} onPress={() => setAuthMode("login")} />
        </View>

        {authMode === "register" ? (
          <>
            <Field
              label="Display name"
              value={authForm.displayName}
              onChangeText={(value) => setAuthForm((current) => ({ ...current, displayName: value }))}
              placeholder="Maya Rivers"
            />
            <Field
              label="Handle"
              value={authForm.handle}
              onChangeText={(value) => setAuthForm((current) => ({ ...current, handle: value.toLowerCase().replace(/\s+/g, "") }))}
              placeholder="mayaonmix"
              autoCapitalize="none"
            />
            <Field
              label="City / region"
              value={authForm.cityRegion}
              onChangeText={(value) => setAuthForm((current) => ({ ...current, cityRegion: value }))}
              placeholder="Austin, TX"
            />
          </>
        ) : null}

        <Field
          label="Email"
          value={authForm.email}
          onChangeText={(value) => setAuthForm((current) => ({ ...current, email: value }))}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Field
          label="Password"
          value={authForm.password}
          onChangeText={(value) => setAuthForm((current) => ({ ...current, password: value }))}
          placeholder="At least 8 characters"
          secureTextEntry
        />

        <ActionButton
          label={authLoading ? "Working..." : authMode === "register" ? "Create account" : "Sign in"}
          onPress={() => void handleAuthSubmit()}
          kind="primary"
          disabled={authLoading}
        />

        <View style={styles.inlineCallout}>
          <Text style={styles.inlineCalloutLabel}>API target</Text>
          <Text style={styles.inlineCalloutCopy}>
            {API_BASE_URL}
          </Text>
        </View>
      </ScrollView>
    );
  }

  function renderIntro() {
    return (
      <View style={styles.introScreen}>
        <View style={styles.introOrb} />
        <Text style={styles.logo}>{brand.name}</Text>
        <Text style={styles.introTitle}>Meet live. Compete live. Move fast.</Text>
        <Text style={styles.introCopy}>
          Your account is live. Next, we save profile details, start verification, and use that state to gate the live
          product properly.
        </Text>
        {renderBanner()}
        <View style={styles.tagRow}>
          <Tag label={user?.handle ?? "new account"} accent="blue" />
          <Tag label={user?.verificationStatus ?? "browse_only"} accent={liveUnlocked ? "volt" : "coral"} />
        </View>
        <View style={styles.introActions}>
          <ActionButton label="Open the arena" onPress={() => setShowIntro(false)} kind="secondary" />
          {!liveUnlocked ? (
            <ActionButton
              label={verificationLoading ? "Starting..." : "Start verification"}
              onPress={() => void handleStartVerification()}
              kind="primary"
              disabled={verificationLoading}
            />
          ) : null}
        </View>
      </View>
    );
  }

  function renderMatchTab() {
    return (
      <View style={styles.tabContent}>
        <View style={styles.heroCard}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.kicker}>QuickMatch live</Text>
              <Text style={styles.sectionTitle}>Swipe-first 1:1 video</Text>
            </View>
            <Tag label={liveUnlocked ? "Live unlocked" : "Browse only"} accent={liveUnlocked ? "volt" : "coral"} />
          </View>
          <Text style={styles.supportCopy}>
            Choose one channel, one topic, and enter a 90-second live room. Swipe to the next person anytime.
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalRow}>
            {channels.map((channel) => {
              const active = channel.slug === selectedChannel;
              return (
                <Pressable
                  key={channel.slug}
                  onPress={() => setSelectedChannel(channel.slug)}
                  style={[styles.channelChip, active ? styles.channelChipActive : null]}
                >
                  <Text style={[styles.channelChipText, active ? styles.channelChipTextActive : null]}>
                    {channel.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalRow}>
            {activeChannel.topics.map((topic) => {
              const active = topic === selectedTopic;
              return (
                <Pressable
                  key={topic}
                  onPress={() => setSelectedTopic(topic)}
                  style={[styles.topicChip, active ? styles.topicChipActive : null]}
                >
                  <Text style={styles.topicChipText}>{topic}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.matchStage}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.matchTitle}>
                {activeMatch.name}, {activeMatch.ageBand}
              </Text>
              <Text style={styles.matchMeta}>
                {activeMatch.city} · {selectedTopic}
              </Text>
            </View>
            <View style={styles.timerBadge}>
              <Text style={styles.timerValue}>{secondsRemaining}s</Text>
            </View>
          </View>
          <View style={styles.tagRow}>
            {activeMatch.tags.map((tag) => (
              <Tag key={tag} label={tag} accent="ink" />
            ))}
          </View>
          <Text style={styles.openerLabel}>Prompt</Text>
          <Text style={styles.openerText}>{activeMatch.opener}</Text>
          <View style={styles.actionRow}>
            <ActionButton label="Swipe next" onPress={cycleMatch} kind="secondary" />
            <ActionButton
              label={liveUnlocked ? "Live unlocked" : verificationLoading ? "Starting..." : "Verify to go live"}
              onPress={() => void handleStartVerification()}
              kind="primary"
              disabled={liveUnlocked || verificationLoading}
            />
          </View>
          <View style={styles.inlineCallout}>
            <Text style={styles.inlineCalloutLabel}>Verification gate</Text>
            <Text style={styles.inlineCalloutCopy}>{verificationSummary}</Text>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Daily drops</Text>
            <Text style={styles.sectionHint}>National launch rhythm</Text>
          </View>
          {dailyDrops.map((drop) => (
            <View key={drop.label} style={styles.listRow}>
              <View style={styles.listRowLeft}>
                <Text style={styles.listRowTime}>{drop.time}</Text>
                <Text style={styles.listRowTitle}>{drop.label}</Text>
              </View>
              <Text style={styles.listRowCopy}>{drop.detail}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  function renderTournamentsTab() {
    return (
      <View style={styles.tabContent}>
        <View style={styles.prizeCard}>
          <Text style={styles.kicker}>Featured prize event</Text>
          <Text style={styles.sectionTitle}>{featuredPrizeEvent.title}</Text>
          <Text style={styles.supportCopy}>
            Sponsor: {featuredPrizeEvent.sponsor}. Prize: {featuredPrizeEvent.prize}
          </Text>
          <View style={styles.tagRow}>
            <Tag label="One per day max" accent="coral" />
            <Tag label="Only on funded days" accent="ink" />
          </View>
          <ActionButton
            label={liveUnlocked ? "Eligible for live entry" : verificationLoading ? "Starting..." : "Verify to enter"}
            onPress={() => void handleStartVerification()}
            kind="primary"
            disabled={liveUnlocked || verificationLoading}
          />
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Bracket lineup</Text>
            <Text style={styles.sectionHint}>Trivia more frequent than debate</Text>
          </View>
          {tournaments.map((tournament) => (
            <View key={tournament.id} style={styles.tournamentCard}>
              <View style={styles.rowBetween}>
                <Text style={styles.listRowTitle}>{tournament.name}</Text>
                <Tag label={tournament.type} accent="blue" />
              </View>
              <Text style={styles.listRowCopy}>
                {tournament.time} · {tournament.bracketSize}-person bracket · {tournament.topic}
              </Text>
              <Text style={styles.sectionHint}>{tournament.status}</Text>
            </View>
          ))}
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Top arena streaks</Text>
            <Text style={styles.sectionHint}>Watch mode stays active after elimination</Text>
          </View>
          {leaderboard.slice(0, 3).map((entry) => (
            <View key={entry.handle} style={styles.rankRow}>
              <View style={styles.rankBadge}>
                <Text style={styles.rankBadgeText}>{entry.rank}</Text>
              </View>
              <View style={styles.rankMeta}>
                <Text style={styles.listRowTitle}>{entry.handle}</Text>
                <Text style={styles.listRowCopy}>
                  {entry.title} · {entry.wins} wins · {entry.streak} streak
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  }

  function renderInboxTab() {
    return (
      <View style={styles.tabContent}>
        <View style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Follow-up lane</Text>
            <Text style={styles.sectionHint}>Post-chat social loop</Text>
          </View>
          {inboxThreads.map((thread) => (
            <View key={thread.handle + thread.context} style={styles.threadCard}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.listRowTitle}>{thread.handle}</Text>
                  <Text style={styles.sectionHint}>{thread.context}</Text>
                </View>
                <Tag label={`${thread.unread} unread`} accent={thread.unread > 0 ? "coral" : "ink"} />
              </View>
              <Text style={styles.supportCopy}>{thread.lastMessage}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  function renderProfileTab() {
    return (
      <View style={styles.tabContent}>
        <View style={styles.heroCard}>
          <View style={styles.rowBetween}>
            <View style={styles.flexOne}>
              <Text style={styles.kicker}>Profile</Text>
              <Text style={styles.sectionTitle}>{user?.displayName ?? "No profile loaded"}</Text>
            </View>
            <Tag label={user?.verificationStatus ?? "browse_only"} accent={liveUnlocked ? "volt" : "coral"} />
          </View>
          <Text style={styles.supportCopy}>{user?.handle ? `${user.handle} · ${user.cityRegion}` : "No session loaded."}</Text>
          <Text style={styles.supportCopy}>{verificationSummary}</Text>
          <View style={styles.actionRow}>
            <ActionButton
              label={verificationLoading ? "Working..." : "Start verification"}
              onPress={() => void handleStartVerification()}
              kind="primary"
              disabled={verificationLoading || liveUnlocked}
            />
            <ActionButton label="Sign out" onPress={() => void handleLogout()} kind="secondary" />
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Edit profile</Text>
          <Field
            label="Display name"
            value={profileDraft.displayName}
            onChangeText={(value) => setProfileDraft((current) => ({ ...current, displayName: value }))}
            placeholder="Display name"
          />
          <Field
            label="City / region"
            value={profileDraft.cityRegion}
            onChangeText={(value) => setProfileDraft((current) => ({ ...current, cityRegion: value }))}
            placeholder="Austin, TX"
          />
          <Field
            label="Bio"
            value={profileDraft.bio}
            onChangeText={(value) => setProfileDraft((current) => ({ ...current, bio: value }))}
            placeholder="What should people know before they match with you?"
            multiline
          />
          <Field
            label="Interests"
            value={profileDraft.interests}
            onChangeText={(value) => setProfileDraft((current) => ({ ...current, interests: value }))}
            placeholder="Music, Anime, Fitness"
          />
          <Field
            label="Languages"
            value={profileDraft.languages}
            onChangeText={(value) => setProfileDraft((current) => ({ ...current, languages: value }))}
            placeholder="English, Spanish learner"
          />
          <Field
            label="Creator roles"
            value={profileDraft.creatorRoles}
            onChangeText={(value) => setProfileDraft((current) => ({ ...current, creatorRoles: value }))}
            placeholder="DJ, Editor"
          />
          <Field
            label="Expertise tags"
            value={profileDraft.expertiseTags}
            onChangeText={(value) => setProfileDraft((current) => ({ ...current, expertiseTags: value }))}
            placeholder="Career, Style"
          />
          <ActionButton
            label={profileSaving ? "Saving..." : "Save profile"}
            onPress={() => void handleSaveProfile()}
            kind="primary"
            disabled={profileSaving}
          />
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Verification provider</Text>
          <Text style={styles.supportCopy}>
            Provider: {verificationInfo?.provider ?? "not started"} · Inquiry: {verificationInfo?.inquiryId ?? "none"}
          </Text>
          {verificationInfo?.mode === "hosted_link" && verificationInfo.launchUrl ? (
            <ActionButton
              label="Open provider link"
              onPress={() => void Linking.openURL(verificationInfo.launchUrl ?? "")}
              kind="secondary"
            />
          ) : null}
          {(verificationInfo?.provider === "mock" || verificationInfo?.provider === null) && !liveUnlocked ? (
            <>
              <Text style={styles.sectionHint}>Mock provider mode lets us complete verification inside the app for now.</Text>
              <View style={styles.tagRow}>
                {ageBands.map((band) => (
                  <Pressable
                    key={band}
                    onPress={() => setSelectedAgeBand(band)}
                    style={[styles.topicChip, selectedAgeBand === band ? styles.topicChipActive : null]}
                  >
                    <Text style={styles.topicChipText}>{band}</Text>
                  </Pressable>
                ))}
              </View>
              <ActionButton
                label={verificationLoading ? "Working..." : "Simulate provider approval"}
                onPress={() => void handleCompleteVerification()}
                kind="secondary"
                disabled={verificationLoading}
              />
            </>
          ) : null}
        </View>
      </View>
    );
  }

  if (bootstrapping) {
    return (
      <View style={styles.app}>
        <StatusBar style="light" />
        {renderBootstrapping()}
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.app}>
        <StatusBar style="light" />
        {renderAuthScreen()}
      </View>
    );
  }

  return (
    <View style={styles.app}>
      <StatusBar style="light" />
      {showIntro ? (
        renderIntro()
      ) : (
        <>
          <View style={styles.appHeader}>
            <View>
              <Text style={styles.logo}>{brand.name}</Text>
              <Text style={styles.appSubhead}>{user.handle} · {user.cityRegion}</Text>
            </View>
            <Tag label={activeTab} accent="blue" />
          </View>

          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {renderBanner()}
            {activeTab === "Match" && renderMatchTab()}
            {activeTab === "Tournaments" && renderTournamentsTab()}
            {activeTab === "Inbox" && renderInboxTab()}
            {activeTab === "Profile" && renderProfileTab()}
          </ScrollView>

          <View style={styles.tabBar}>
            {tabs.map((tab) => {
              const active = tab === activeTab;
              return (
                <Pressable key={tab} onPress={() => setActiveTab(tab)} style={[styles.tabButton, active ? styles.tabButtonActive : null]}>
                  <Text style={[styles.tabButtonText, active ? styles.tabButtonTextActive : null]}>{tab}</Text>
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  multiline,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  multiline?: boolean;
}) {
  return (
    <View style={styles.fieldBlock}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="rgba(246,248,252,0.35)"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        multiline={multiline}
        style={[styles.input, multiline ? styles.textArea : null]}
      />
    </View>
  );
}

function ActionButton({
  label,
  onPress,
  kind,
  disabled,
}: {
  label: string;
  onPress: () => void;
  kind: "primary" | "secondary";
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.actionButton,
        kind === "primary" ? styles.primaryButton : styles.secondaryButton,
        disabled ? styles.actionButtonDisabled : null,
      ]}
    >
      <Text style={[styles.actionButtonText, kind === "primary" ? styles.primaryButtonText : styles.secondaryButtonText]}>
        {label}
      </Text>
    </Pressable>
  );
}

function ModeButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.modeButton, active ? styles.modeButtonActive : null]}>
      <Text style={[styles.modeButtonText, active ? styles.modeButtonTextActive : null]}>{label}</Text>
    </Pressable>
  );
}

function Tag({ label, accent }: { label: string; accent: "volt" | "coral" | "blue" | "ink" }) {
  return (
    <View
      style={[
        styles.tag,
        accent === "volt"
          ? styles.tagVolt
          : accent === "coral"
            ? styles.tagCoral
            : accent === "blue"
              ? styles.tagBlue
              : styles.tagInk,
      ]}
    >
      <Text style={styles.tagText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: "#081122",
    paddingTop: 56,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 120,
    gap: 16,
  },
  loadingScreen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 12,
  },
  loadingTitle: {
    color: "#F6F8FC",
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
  },
  loadingCopy: {
    color: "rgba(246,248,252,0.72)",
    textAlign: "center",
    lineHeight: 22,
  },
  authScreen: {
    paddingHorizontal: 20,
    paddingBottom: 48,
    gap: 14,
  },
  authTitle: {
    color: "#F6F8FC",
    fontSize: 34,
    lineHeight: 36,
    fontWeight: "900",
    marginTop: 10,
  },
  authCopy: {
    color: "rgba(246,248,252,0.72)",
    lineHeight: 22,
  },
  logo: {
    color: "#F6F8FC",
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: 4,
  },
  modeRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  modeButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  modeButtonActive: {
    backgroundColor: "#1967FF",
    borderColor: "#1967FF",
  },
  modeButtonText: {
    color: "rgba(246,248,252,0.72)",
    fontWeight: "800",
  },
  modeButtonTextActive: {
    color: "#F6F8FC",
  },
  fieldBlock: {
    gap: 8,
  },
  fieldLabel: {
    color: "#D9FF3F",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
  input: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    color: "#F6F8FC",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  textArea: {
    minHeight: 92,
    textAlignVertical: "top",
  },
  banner: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  errorBanner: {
    backgroundColor: "rgba(255,90,79,0.16)",
    borderWidth: 1,
    borderColor: "rgba(255,90,79,0.22)",
  },
  infoBanner: {
    backgroundColor: "rgba(25,103,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(25,103,255,0.22)",
  },
  bannerText: {
    color: "#F6F8FC",
    lineHeight: 20,
  },
  introScreen: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
    alignItems: "flex-start",
    gap: 18,
  },
  introOrb: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: "#D9FF3F",
    shadowColor: "#D9FF3F",
    shadowOpacity: 0.4,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
  },
  introTitle: {
    color: "#F6F8FC",
    fontSize: 42,
    lineHeight: 42,
    fontWeight: "900",
    maxWidth: 280,
  },
  introCopy: {
    color: "rgba(246,248,252,0.72)",
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 340,
  },
  introActions: {
    width: "100%",
    gap: 12,
  },
  appHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  appSubhead: {
    color: "rgba(246,248,252,0.62)",
    marginTop: 4,
  },
  tabContent: {
    gap: 16,
  },
  heroCard: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderRadius: 24,
    padding: 18,
    gap: 14,
  },
  matchStage: {
    backgroundColor: "rgba(25,103,255,0.12)",
    borderColor: "rgba(25,103,255,0.22)",
    borderWidth: 1,
    borderRadius: 28,
    padding: 18,
    gap: 14,
  },
  sectionCard: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderRadius: 24,
    padding: 18,
    gap: 14,
  },
  prizeCard: {
    backgroundColor: "rgba(255,90,79,0.18)",
    borderColor: "rgba(255,90,79,0.3)",
    borderWidth: 1,
    borderRadius: 24,
    padding: 18,
    gap: 14,
  },
  flexOne: {
    flex: 1,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  kicker: {
    color: "#D9FF3F",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  sectionTitle: {
    color: "#F6F8FC",
    fontSize: 24,
    fontWeight: "800",
    lineHeight: 28,
    marginTop: 6,
  },
  sectionHint: {
    color: "rgba(246,248,252,0.62)",
    fontSize: 13,
  },
  supportCopy: {
    color: "rgba(246,248,252,0.78)",
    lineHeight: 22,
    fontSize: 15,
  },
  horizontalRow: {
    gap: 10,
  },
  channelChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  channelChipActive: {
    backgroundColor: "#D9FF3F",
    borderColor: "#D9FF3F",
  },
  channelChipText: {
    color: "#F6F8FC",
    fontWeight: "700",
  },
  channelChipTextActive: {
    color: "#081122",
  },
  topicChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  topicChipActive: {
    backgroundColor: "rgba(25,103,255,0.34)",
  },
  topicChipText: {
    color: "#F6F8FC",
    fontSize: 13,
    fontWeight: "700",
  },
  matchTitle: {
    color: "#F6F8FC",
    fontSize: 28,
    fontWeight: "900",
  },
  matchMeta: {
    color: "rgba(246,248,252,0.7)",
    marginTop: 4,
    fontSize: 14,
  },
  timerBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(217,255,63,0.18)",
  },
  timerValue: {
    color: "#D9FF3F",
    fontWeight: "900",
    fontSize: 18,
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  openerLabel: {
    color: "#D9FF3F",
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  openerText: {
    color: "#F6F8FC",
    fontSize: 17,
    lineHeight: 24,
    fontWeight: "700",
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  actionButton: {
    minHeight: 48,
    borderRadius: 999,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButton: {
    backgroundColor: "#D9FF3F",
  },
  secondaryButton: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  actionButtonDisabled: {
    opacity: 0.55,
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: "800",
  },
  primaryButtonText: {
    color: "#081122",
  },
  secondaryButtonText: {
    color: "#F6F8FC",
  },
  inlineCallout: {
    backgroundColor: "rgba(8,17,34,0.45)",
    borderRadius: 18,
    padding: 14,
    gap: 6,
  },
  inlineCalloutLabel: {
    color: "#D9FF3F",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1.1,
  },
  inlineCalloutCopy: {
    color: "rgba(246,248,252,0.72)",
    lineHeight: 20,
  },
  listRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.06)",
  },
  listRowLeft: {
    flexShrink: 0,
    maxWidth: "45%",
    gap: 4,
  },
  listRowTime: {
    color: "#D9FF3F",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1.1,
  },
  listRowTitle: {
    color: "#F6F8FC",
    fontSize: 16,
    fontWeight: "800",
  },
  listRowCopy: {
    color: "rgba(246,248,252,0.72)",
    lineHeight: 20,
    flex: 1,
    textAlign: "right",
  },
  tournamentCard: {
    gap: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.06)",
  },
  rankRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  rankBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(217,255,63,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  rankBadgeText: {
    color: "#D9FF3F",
    fontWeight: "900",
  },
  rankMeta: {
    flex: 1,
    gap: 2,
  },
  threadCard: {
    gap: 10,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.06)",
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  tagVolt: {
    backgroundColor: "rgba(217,255,63,0.18)",
  },
  tagCoral: {
    backgroundColor: "rgba(255,90,79,0.18)",
  },
  tagBlue: {
    backgroundColor: "rgba(25,103,255,0.22)",
  },
  tagInk: {
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  tagText: {
    color: "#F6F8FC",
    fontSize: 12,
    fontWeight: "800",
  },
  tabBar: {
    position: "absolute",
    left: 14,
    right: 14,
    bottom: 18,
    backgroundColor: "rgba(8,17,34,0.96)",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    flexDirection: "row",
    padding: 8,
    gap: 8,
  },
  tabButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  tabButtonActive: {
    backgroundColor: "#1967FF",
  },
  tabButtonText: {
    color: "rgba(246,248,252,0.68)",
    fontWeight: "800",
  },
  tabButtonTextActive: {
    color: "#F6F8FC",
  },
});
