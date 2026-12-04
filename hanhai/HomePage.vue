<template>
  <main class="flex min-h-screen flex-col bg-muted/30">
    <header
      class="fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300"
      :class="scrolled ? 'border-border bg-background text-foreground shadow-sm' : 'border-transparent bg-transparent text-white'"
      :style="scrolled ? undefined : headerOverHeroStyle"
    >
      <div class="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:min-h-20">
        <a href="/" class="flex min-w-0 items-center gap-2.5 font-semibold sm:gap-3">
          <img :src="brandLogoUrl" :alt="`${site.name} Logo`" class="size-10 shrink-0 rounded-md object-contain sm:size-12" />
          <span class="truncate text-lg font-bold tracking-tight sm:text-xl">{{ site.name }}</span>
        </a>
        <div class="flex shrink-0 items-center gap-2">
          <PublicNav />
        </div>
      </div>
    </header>

    <section class="relative overflow-hidden pt-16 sm:pt-20">
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0"
        style="background-image: linear-gradient(135deg, #082c46 0%, #0c3b5e 36%, #14507f 68%, #1e6fd2 100%)"
      ></div>
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0"
        style="background-image: radial-gradient(60% 70% at 18% 0%, rgba(90, 169, 230, 0.32) 0%, transparent 70%), radial-gradient(50% 60% at 88% 12%, rgba(30, 111, 210, 0.38) 0%, transparent 72%)"
      ></div>

      <img :src="heroArtUrl" alt="" aria-hidden="true" class="hero-art" />
      <div aria-hidden="true" class="hero-veil"></div>

      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 z-[3]"
        style="background-image: linear-gradient(to right, rgba(255, 255, 255, 0.10) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.10) 1px, transparent 1px); background-size: 56px 56px; -webkit-mask-image: radial-gradient(75% 80% at 50% 0%, #000 0%, transparent 100%); mask-image: radial-gradient(75% 80% at 50% 0%, #000 0%, transparent 100%)"
      ></div>

      <div class="hero-inner relative mx-auto w-full max-w-6xl px-5">
        <div class="hero-copy">
          <span class="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white/80 backdrop-blur">
            <span class="size-1.5 rounded-full bg-[#7cc4f5]"></span>
            {{ messages.auth.login.tagline }}
          </span>

          <h1 class="mt-5 max-w-xl text-balance text-3xl font-semibold leading-[1.14] tracking-tight text-white md:text-[32px] lg:text-[36px] xl:text-[42px]">
            {{ localizedSubtitle || messages.storefront.fallbackSubtitle }}
          </h1>

          <div class="relative mt-8 w-full max-w-md">
            <SearchIcon class="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-white/55" />
            <Input
              v-model="query"
              class="h-12 rounded-full border-white/25 bg-white/10 pl-12 pr-4 text-base text-white shadow-none backdrop-blur placeholder:text-white/55 focus-visible:border-white/50 focus-visible:ring-white/20"
              :placeholder="messages.storefront.searchProducts"
              :aria-label="messages.storefront.searchProducts"
            />
          </div>

          <ul class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-white/70">
            <li class="flex items-center gap-2">
              <CheckIcon class="size-4 text-[#7cc4f5]" />
              {{ messages.auth.login.createOrder }}
            </li>
            <li class="flex items-center gap-2">
              <CheckIcon class="size-4 text-[#7cc4f5]" />
              {{ messages.auth.login.securePayment }}
            </li>
            <li class="flex items-center gap-2">
              <CheckIcon class="size-4 text-[#7cc4f5]" />
              {{ messages.auth.login.delivery }}
            </li>
          </ul>
        </div>
      </div>
    </section>

    <div v-if="localizedNotice" class="border-b bg-muted/40">
      <div class="mx-auto flex max-w-6xl items-center gap-3 px-5 py-2.5 text-sm leading-6 text-muted-foreground">
        <InfoIcon class="size-4 shrink-0 text-foreground" />
        <button type="button" class="shrink-0 cursor-pointer text-xs font-medium text-foreground underline underline-offset-4 hover:opacity-80" @click="noticeDetailOpen = true">{{ messages.storefront.noticeViewFull }}</button>
        <div class="min-w-0 flex-1 overflow-hidden whitespace-nowrap">
          <p v-if="!shouldMarqueeNotice" class="m-0 truncate" :title="localizedNotice">{{ localizedNotice }}</p>
          <template v-else>
            <p class="sr-only">{{ localizedNotice }}</p>
            <div aria-hidden="true" class="notice-marquee-track inline-flex w-max animate-notice-marquee">
              <span class="shrink-0 pr-12">{{ localizedNotice }}</span>
              <span class="shrink-0 pr-12">{{ localizedNotice }}</span>
            </div>
          </template>
        </div>
      </div>
    </div>

    <section class="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:py-12">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-xl font-semibold tracking-normal">{{ messages.storefront.products }}</h2>
          <p class="mt-1 text-sm text-muted-foreground">{{ query ? t(messages.storefront.relatedProducts, { count: visibleProducts.length }) : messages.storefront.fallbackSubtitle }}</p>
        </div>
        <div v-if="topCategories.length" class="flex max-w-full gap-2 overflow-x-auto pb-1 sm:justify-end" :aria-label="messages.storefront.categories">
          <Button class="shrink-0 cursor-pointer" size="sm" :variant="selectedCategory === null ? 'default' : 'outline'" @click="selectedCategory = null">{{ messages.storefront.all }}</Button>
          <template v-for="category in topCategories" :key="category.id">
            <DropdownMenu v-if="childrenOf(category).length">
              <DropdownMenuTrigger as-child>
                <Button class="shrink-0 cursor-pointer" size="sm" :variant="isCategoryActive(category) ? 'default' : 'outline'">
                  {{ selectedChildLabel(category) }}
                  <ChevronDownIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" class="w-52">
                <DropdownMenuLabel>{{ categoryLabel(category) }}</DropdownMenuLabel>
                <DropdownMenuItem class="cursor-pointer" @select="selectedCategory = category.id">
                  {{ messages.storefront.all }}
                  <CheckIcon v-if="selectedCategory === category.id" class="ml-auto" />
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem v-for="child in childrenOf(category)" :key="child.id" class="cursor-pointer" @select="selectedCategory = child.id">
                  {{ categoryLabel(child) }}
                  <CheckIcon v-if="selectedCategory === child.id" class="ml-auto" />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button v-else class="shrink-0 cursor-pointer" size="sm" :variant="selectedCategory === category.id ? 'default' : 'outline'" @click="selectedCategory = category.id">{{ categoryLabel(category) }}</Button>
          </template>
        </div>
      </div>

      <div v-if="visibleProducts.length" class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article v-for="product in visibleProducts" :key="product.id" class="group overflow-hidden rounded-lg border bg-card transition-shadow hover:shadow-lg">
          <a :href="`/product/${product.slug}`" class="block">
            <div class="relative aspect-4/3 overflow-hidden bg-muted">
              <img :src="product.coverImage || defaultProductImage" :alt="productName(product)" class="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
              <Badge variant="secondary" class="absolute left-2 top-2 bg-background/90 text-xs backdrop-blur">{{ productCategoryName(product) || messages.storefront.products }}</Badge>
            </div>
            <div class="flex min-h-28 flex-col p-3">
              <h3 class="line-clamp-2 text-sm font-semibold tracking-normal">{{ productName(product) }}</h3>
              <p v-if="productSubtitle(product)" class="mt-1 line-clamp-1 text-xs text-muted-foreground">{{ productSubtitle(product) }}</p>
              <div class="mt-auto flex items-end justify-between gap-2 pt-3">
                <span :class="stockClass(product)" class="text-xs">{{ stockLabel(product) }}</span>
                <span class="shrink-0 text-lg font-semibold tabular-nums">{{ product.price }}<CurrencyHint /></span>
              </div>
            </div>
          </a>
        </article>
      </div>

      <div v-else class="mt-6 border border-dashed bg-background px-6 py-16 text-center">
        <PackageOpenIcon class="mx-auto size-8 text-muted-foreground" />
        <h3 class="mt-4 text-base font-semibold">{{ messages.storefront.noProducts }}</h3>
        <p class="mt-2 text-sm text-muted-foreground">{{ messages.storefront.noProductsDescription }}</p>
      </div>
    </section>

    <StorefrontFooter />

    <Dialog :open="noticePopupOpen" @update:open="closeNoticePopup">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ messages.storefront.noticeTitle }}</DialogTitle>
        </DialogHeader>
        <p class="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{{ localizedNotice }}</p>
        <DialogFooter>
          <DialogClose as-child><Button type="button" class="w-full">{{ messages.common.close }}</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="noticeDetailOpen">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ messages.storefront.noticeTitle }}</DialogTitle>
        </DialogHeader>
        <p class="max-h-[60vh] overflow-y-auto whitespace-pre-wrap wrap-break-word text-sm leading-6 text-muted-foreground">{{ localizedNotice }}</p>
        <DialogFooter>
          <DialogClose as-child><Button type="button" class="w-full">{{ messages.common.close }}</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </main>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { CheckIcon, ChevronDownIcon, InfoIcon, PackageOpenIcon, SearchIcon } from "@lucide/vue";
import markUrl from "@/hanhai/assets/mark.webp?url";
import heroArtUrl from "@/hanhai/assets/wave-hero.webp?url";
import defaultProductImage from "@/assets/product_img.jpg?url";
import { useData } from "vike-vue/useData";
import { usePageContext } from "vike-vue/usePageContext";
import PublicNav from "@/components/storefront/PublicNav.vue";
import StorefrontFooter from "@/components/storefront/StorefrontFooter.vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import type { HomeData } from "@/hanhai/home-data.server";
import CurrencyHint from "@/components/storefront/CurrencyHint.vue";
import { useStorefrontPreferences } from "@/lib/storefront-preferences";
import { pickLocalizedOptionalText, pickLocalizedText, type LocalizedNullableText } from "@/lib/i18n/localized-text";
import { readCookieValue } from "@/lib/i18n/locale";
import { noticeVersion } from "@/lib/notice-version";
import { hasShownNoticePopupThisLoad, markNoticePopupShownThisLoad } from "@/lib/notice-popup-session";
import { categoryScopeIds } from "@/lib/category-hierarchy";

type Product = HomeData["products"][number];
type Category = HomeData["categories"][number];
type Site = {
  name: string;
  subtitle: LocalizedNullableText;
  logo: string | null;
  notice: LocalizedNullableText;
  noticePopupMode: "off" | "once" | "always";

  footerText: LocalizedNullableText;
};

const pageData = useData<Partial<HomeData>>();
const data = {
  products: Array.isArray(pageData?.products) ? pageData.products : [],
  categories: Array.isArray(pageData?.categories) ? pageData.categories : [],
} as unknown as HomeData;
const pageContext = usePageContext() as unknown as { site: Site };
const site = pageContext.site;
const { messages, t, locale } = useStorefrontPreferences();
const selectedCategory = ref<number | null>(data.categories.find((item) => item.featured)?.id ?? null);
const topCategories = computed(() => data.categories.filter((item) => item.parentId === null));
function childrenOf(category: Category) { return data.categories.filter((item) => item.parentId === category.id); }
function isCategoryActive(category: Category) { return selectedCategory.value === category.id || childrenOf(category).some((item) => item.id === selectedCategory.value); }
function selectedChildLabel(category: Category) {
  const child = data.categories.find((item) => item.parentId === category.id && item.id === selectedCategory.value);
  return child ? `${categoryLabel(category)} · ${categoryLabel(child)}` : categoryLabel(category);
}
const categoryScope = computed<Set<number> | null>(() => (selectedCategory.value === null ? null : new Set(categoryScopeIds(data.categories, selectedCategory.value))));
const query = ref("");
const localizedNotice = computed(() => (site.notice ? pickLocalizedText(site.notice, locale.value) : ""));
const localizedSubtitle = computed(() => (site.subtitle ? pickLocalizedText(site.subtitle, locale.value) : ""));
const shouldMarqueeNotice = computed(() => localizedNotice.value.length > 30);
const noticePopupMode = site.noticePopupMode;
const noticeCookieName = "storefront-notice-seen";
const noticePopupOpen = ref(false);
const noticeDetailOpen = ref(false);
const scrolled = ref(false);
const headerOverHeroStyle = {
  "--foreground": "#ffffff",
  "--muted-foreground": "rgba(255, 255, 255, 0.72)",
  "--muted": "rgba(255, 255, 255, 0.18)",
  "--primary": "#ffffff",
  "--primary-foreground": "#0c3b5e",
  "--accent": "rgba(255, 255, 255, 0.14)",
  "--accent-foreground": "#ffffff",
};
function onScroll() {
  scrolled.value = window.scrollY > 8;
}
onMounted(() => {
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
});
onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
});

function writeNoticeSeen() {
  const text = localizedNotice.value.trim();
  if (!text || typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${noticeCookieName}=${noticeVersion(text)}; path=/; max-age=31536000; samesite=lax${secure}`;
}
function closeNoticePopup(open: boolean) {
  noticePopupOpen.value = open;
  if (!open && noticePopupMode === "once") writeNoticeSeen();
}
onMounted(() => {
  const text = localizedNotice.value.trim();
  if (noticePopupMode === "off" || !text) return;
  if (noticePopupMode === "always") {
    if (hasShownNoticePopupThisLoad()) return;
    markNoticePopupShownThisLoad();
    noticePopupOpen.value = true;
    return;
  }
  if (readCookieValue(document.cookie, noticeCookieName) !== noticeVersion(text)) noticePopupOpen.value = true;
});
// 后台上传的 logo 是「图形 + 店名」组合图，顶栏右侧已单独显示店名，直接使用会重复一次。
// 这里改用从中抠出的透明纯图形标；后台上传的设置仍保留，供其他位置使用。
const brandLogoUrl = computed(() => markUrl);
function productName(product: Product) { return pickLocalizedText(product.name, locale.value); }
function productSubtitle(product: Product) { return product.subtitle ? pickLocalizedOptionalText(product.subtitle, locale.value) : null; }
function productCategoryName(product: Product) { return product.categoryName ? pickLocalizedOptionalText(product.categoryName, locale.value) : null; }
function categoryLabel(category: Category) { return pickLocalizedText(category.name, locale.value); }
const visibleProducts = computed(() => {
  const keyword = query.value.trim().toLowerCase();
  return data.products.filter((product) =>
    (categoryScope.value === null || (product.categoryId !== null && categoryScope.value.has(product.categoryId)))
    && (!keyword || productName(product).toLowerCase().includes(keyword) || (productSubtitle(product) ?? "").toLowerCase().includes(keyword)),
  );
});

function stockLabel(product: Product) {
  if (product.availableStock === null) return messages.value.storefront.stockAvailable;
  return product.availableStock > 0
    ? t(messages.value.storefront.stockCount, { count: product.availableStock })
    : messages.value.storefront.outOfStock;
}
function stockClass(product: Product) {
  return product.availableStock === 0 ? "text-orange-500" : "text-muted-foreground";
}
</script>

<style scoped>
/* Hero 插画：手机端铺在上半部，桌面端改为左图右文（文字落在图右侧的渐隐区） */
.hero-art {
  position: absolute;
  z-index: 1;
  top: 4rem;
  left: -26%;
  width: 168%;
  max-width: none;
  pointer-events: none;
  opacity: 0.96;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 16%, #000 84%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, #000 16%, #000 84%, transparent 100%);
}

.hero-veil {
  position: absolute;
  z-index: 2;
  inset: auto 0 0 0;
  height: 56%;
  pointer-events: none;
  background: linear-gradient(to top, rgba(7, 38, 60, 0.97) 0%, rgba(7, 38, 60, 0.86) 44%, rgba(7, 38, 60, 0) 100%);
}

.hero-inner {
  z-index: 10;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 660px;
  padding-top: 4rem;
  padding-bottom: 3rem;
}

.hero-copy {
  display: flex;
  width: 100%;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

@media (min-width: 768px) {
  .hero-art {
    top: 50%;
    left: -7%;
    width: 70%;
    transform: translateY(-50%);
    opacity: 1;
    -webkit-mask-image: linear-gradient(to right, #000 46%, rgba(0, 0, 0, 0.35) 74%, transparent 92%);
    mask-image: linear-gradient(to right, #000 46%, rgba(0, 0, 0, 0.35) 74%, transparent 92%);
  }

  .hero-veil {
    inset: 0 0 0 50%;
    height: auto;
    background: linear-gradient(to right, rgba(8, 44, 70, 0) 0%, rgba(8, 44, 70, 0.74) 26%, rgba(8, 44, 70, 0.92) 54%);
  }

  .hero-inner {
    min-height: 560px;
    padding-top: 5rem;
    padding-bottom: 5rem;
  }

  .hero-copy {
    max-width: 340px;
    margin-left: auto;
    align-items: flex-start;
    text-align: left;
  }
}

@media (min-width: 1024px) {
  .hero-copy {
    max-width: 400px;
  }
}

@media (min-width: 1280px) {
  .hero-copy {
    max-width: 460px;
  }
}

@keyframes notice-marquee {
  from {
    transform: translateX(0);
  }

  to {
    transform: translateX(-50%);
  }
}

.animate-notice-marquee {
  animation: notice-marquee 18s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .animate-notice-marquee {
    animation: none;
  }
}
</style>
