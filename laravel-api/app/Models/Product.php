<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id',
        'brand_id',
        'base_unit_id',
        'product_code',
        'name',
        'slug',
        'description',
        'status',
        'track_inventory',
        'is_sellable',
        'created_by',
    ];

    // A product belongs to a category.
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    // A product belongs to a brand.
    public function brand()
    {
        return $this->belongsTo(Brand::class);
    }

    // A product belongs to a base measurement unit.
    public function baseUnit()
    {
        return $this->belongsTo(Unit::class, 'base_unit_id');
    }

    // A product has multiple variants.
    public function variants()
    {
        return $this->hasMany(ProductVariant::class);
    }

    // A product can have multiple images.
    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class, 'product_id');
    }
}
