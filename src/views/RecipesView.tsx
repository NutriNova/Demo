import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { Recipe } from '../types';
import { featuredRecipesPool, weeklyMealPlan } from '../data/recipes';
import { useInventory } from '../store/InventoryContext';
import { asset } from '../utils/asset';
import { findIngredient } from '../utils/inventory';
import { PageHeader } from '../components/Badges';
import { RecipeModal } from '../components/RecipeModal';

export function RecipesView() {
  const { items, showToast } = useInventory();
  const [recipeIndex, setRecipeIndex] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const currentRecipe = useMemo(
    () => featuredRecipesPool[recipeIndex % featuredRecipesPool.length],
    [recipeIndex],
  );

  const featuredIngredients = useMemo(
    () =>
      currentRecipe.ingredients.slice(0, 4).map((ingredient) => ({
        ...ingredient,
        inFridge: Boolean(findIngredient(items, ingredient.name)),
      })),
    [currentRecipe, items],
  );

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const generateMenu = () => {
    if (generating) return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setGenerating(true);
    setGenerationStep('🔍 Escaneando alimentos en tu nevera y despensa…');

    timers.current.push(
      setTimeout(() => {
        setGenerationStep('🧠 Priorizando productos próximos a caducar para residuo 0…');
      }, 600),
      setTimeout(() => {
        setGenerationStep('🍳 Calculando macros y elaborando el paso a paso…');
      }, 1200),
      setTimeout(() => {
        setRecipeIndex((value) => (value + 1) % featuredRecipesPool.length);
        setGenerating(false);
        setGenerationStep('');
        showToast(
          '✨ ¡Menú anti-desperdicio creado!',
          'Receta optimizada con los ingredientes que tienes en stock.',
        );
      }, 1750),
    );
  };

  return (
    <div className="view">
      <PageHeader
        icon={<ChefHat size={21} />}
        title="Chef IA NutriNova"
        subtitle="Recetas inteligentes anti-desperdicio"
        side={
          <span className="pill pill--yellow">
            <Sparkles size={12} /> IA anti-desperdicio
          </span>
        }
      />

      <section className="ai-card">
        <div className="ai-card__head">
          <span className="ai-card__icon">
            <Sparkles size={20} />
          </span>
          <div>
            <h2>Generador anti-desperdicio con IA</h2>
            <p>
              Diseña platos equilibrados combinando lo que está a punto de caducar en tu nevera.
            </p>
          </div>
        </div>
        {generating ? (
          <div className="ai-card__loading">
            <span className="spinner spinner--light" />
            <span>{generationStep}</span>
          </div>
        ) : (
          <button className="btn btn--yellow btn--block" onClick={generateMenu}>
            <Zap size={18} /> Generar nueva receta con mis alimentos
          </button>
        )}
      </section>

      <div className="section-head">
        <h2>Sugerencia destacada de hoy</h2>
        <span className="section-head__badge">Residuo 0 garantizado</span>
      </div>

      <button className="featured-recipe" onClick={() => setSelectedRecipe(currentRecipe)}>
        <div className="featured-recipe__image">
          <img src={asset(currentRecipe.image)} alt={currentRecipe.title} />
          {currentRecipe.usesExpiringIngredients ? (
            <span className="featured-recipe__flag">♻️ Salva alimentos a punto de caducar</span>
          ) : null}
        </div>
        <div className="featured-recipe__body">
          <h3>{currentRecipe.title}</h3>
          <p>{currentRecipe.subtitle}</p>

          <div className="ingredient-tags">
            {featuredIngredients.map((ingredient) => (
              <span
                className={`ingredient-tag${ingredient.inFridge ? ' is-present' : ''}`}
                key={ingredient.name}
              >
                <CheckCircle2 size={12} />
                {ingredient.name}
                {ingredient.inFridge ? ' · en nevera' : ''}
              </span>
            ))}
          </div>

          <div className="featured-recipe__footer">
            <span className="meta-inline">
              <Clock size={14} /> {currentRecipe.prepTime}
            </span>
            <span className="meta-inline">
              <Flame size={14} /> {currentRecipe.calories}
            </span>
            <span className="featured-recipe__cta">
              Ver paso a paso <ArrowRight size={14} />
            </span>
          </div>
        </div>
      </button>

      <div className="section-head">
        <h2>Planificador semanal inteligente</h2>
        <span className="section-head__meta">
          <Calendar size={14} /> Basado en tu stock
        </span>
      </div>

      <div className="weekly-list">
        {weeklyMealPlan.map((entry) => (
          <button
            className="weekly-row"
            key={entry.day}
            onClick={() => showToast(entry.day, `Menú sugerido: ${entry.meal} (${entry.calories})`, 'info')}
          >
            <span className="weekly-row__day">{entry.day}</span>
            <span className="weekly-row__meal">
              <strong>{entry.meal}</strong>
              <small>
                ⏱ {entry.time} · 🔥 {entry.calories}
              </small>
            </span>
            <span
              className={`tag ${
                entry.badge.toLowerCase().includes('caducidad') ? 'tag--red' : 'tag--muted'
              }`}
            >
              {entry.badge}
            </span>
          </button>
        ))}
      </div>

      <p className="view-footnote">
        Las recetas usan los alimentos de tu inventario. Al cocinar, se descuentan del stock.
      </p>

      <RecipeModal recipe={selectedRecipe} onClose={() => setSelectedRecipe(null)} />
    </div>
  );
}
