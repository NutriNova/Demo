import { useEffect, useRef, useState } from 'react';
import { ChefHat, Clock, Flame, Sparkles, Users } from 'lucide-react';
import type { Recipe } from '../types';
import { useInventory } from '../store/InventoryContext';
import { asset } from '../utils/asset';
import { findIngredient } from '../utils/inventory';
import { Modal } from './Modal';

export function RecipeModal({
  recipe,
  onClose,
}: {
  recipe: Recipe | null;
  onClose: () => void;
}) {
  const { items, cookWithIngredients } = useInventory();
  const [cooking, setCooking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!recipe) {
      setCooking(false);
      if (timer.current) clearTimeout(timer.current);
    }
  }, [recipe]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const handleCook = () => {
    if (!recipe || cooking) return;
    setCooking(true);
    timer.current = setTimeout(() => {
      cookWithIngredients(recipe.expiringMatches);
      setCooking(false);
      onClose();
    }, 550);
  };

  return (
    <Modal
      open={Boolean(recipe)}
      onClose={onClose}
      size="tall"
      bare
      footer={
        recipe ? (
          <button className="btn btn--primary btn--block" onClick={handleCook} disabled={cooking}>
            {cooking ? (
              <span className="spinner spinner--light" />
            ) : (
              <>
                <ChefHat size={19} /> ¡Cocinar y consumir ingredientes!
              </>
            )}
          </button>
        ) : null
      }
    >
      {recipe ? (
        <div className="recipe-detail">
          <div className="recipe-detail__image">
            <img src={asset(recipe.image)} alt={recipe.title} />
            {recipe.isAiGenerated ? (
              <span className="recipe-detail__ai">
                <Sparkles size={13} /> Chef IA NutriNova
              </span>
            ) : null}
          </div>

          <div className="recipe-detail__body">
            <h2>{recipe.title}</h2>
            <p className="recipe-detail__subtitle">{recipe.subtitle}</p>

            <div className="meta-bar">
              <span>
                <Clock size={15} /> {recipe.prepTime}
              </span>
              <span>
                <Flame size={15} /> {recipe.calories}
              </span>
              <span>
                <Users size={15} /> {recipe.servings} raciones
              </span>
            </div>

            {recipe.usesExpiringIngredients ? (
              <div className="waste-banner">
                <span>♻️</span>
                <div>
                  <strong>Aprovecha productos a punto de caducar</strong>
                  <p>Esta receta utiliza: {recipe.expiringMatches.join(', ')}.</p>
                </div>
              </div>
            ) : null}

            <section className="detail-section">
              <h3>Ingredientes necesarios</h3>
              <div className="ingredient-list">
                {recipe.ingredients.map((ingredient) => {
                  const inFridge = findIngredient(items, ingredient.name);
                  return (
                    <div className="ingredient" key={ingredient.name}>
                      <span className="ingredient__name">
                        <span className={`check-dot${inFridge ? ' is-on' : ''}`} />
                        {ingredient.name}
                      </span>
                      <span className="ingredient__right">
                        <span>{ingredient.amount}</span>
                        <span className={`tag ${inFridge ? 'tag--green' : 'tag--muted'}`}>
                          {inFridge
                            ? inFridge.status === 'urgent'
                              ? 'En tu nevera · urgente'
                              : 'En tu nevera'
                            : 'Falta'}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="detail-section">
              <h3>Paso a paso</h3>
              <ol className="steps">
                {recipe.instructions.map((step, index) => (
                  <li key={step}>
                    <span>{index + 1}</span>
                    <p>{step}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
