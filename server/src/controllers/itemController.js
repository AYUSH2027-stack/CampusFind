import Item, {
  ITEM_CATEGORIES,
  ITEM_STATUSES,
  ITEM_TYPES,
} from '../models/Item.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';
import { toPublicItem } from '../utils/mappers.js';
import { escapeRegex, parseDateInput } from '../utils/validators.js';

export async function listItems(req, res, next) {
  try {
    const { q = '', type = '', category = '', status = '' } = req.query;
    const filter = {};
    const validationErrors = [];

    const normalizedType = String(type).trim().toLowerCase();
    if (normalizedType) {
      if (!ITEM_TYPES.includes(normalizedType)) {
        validationErrors.push({
          field: 'type',
          message: `type must be one of: ${ITEM_TYPES.join(', ')}`,
        });
      } else {
        filter.type = normalizedType;
      }
    }

    const normalizedCategory = String(category).trim().toLowerCase();
    if (normalizedCategory) {
      if (!ITEM_CATEGORIES.includes(normalizedCategory)) {
        validationErrors.push({
          field: 'category',
          message: `category must be one of: ${ITEM_CATEGORIES.join(', ')}`,
        });
      } else {
        filter.category = normalizedCategory;
      }
    }

    const normalizedStatus = String(status).trim().toLowerCase();
    if (normalizedStatus) {
      if (!ITEM_STATUSES.includes(normalizedStatus)) {
        validationErrors.push({
          field: 'status',
          message: `status must be one of: ${ITEM_STATUSES.join(', ')}`,
        });
      } else {
        filter.status = normalizedStatus;
      }
    }

    if (validationErrors.length > 0) {
      return sendError(res, 400, 'Invalid filter query parameters', validationErrors);
    }

    const trimmedQuery = String(q).trim();
    if (trimmedQuery) {
      const searchRegex = new RegExp(escapeRegex(trimmedQuery), 'i');
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { location: searchRegex },
      ];
    }

    const parsedPage = Number.parseInt(req.query.page, 10);
    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const page = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
    const limit =
      Number.isNaN(parsedLimit) || parsedLimit < 1
        ? 20
        : Math.min(parsedLimit, 50);
    const skip = (page - 1) * limit;

    const sortParam = String(req.query.sort || 'newest').trim().toLowerCase();
    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      incident: { dateOccurred: -1, createdAt: -1 },
    };
    const sortOption = sortMap[sortParam] || sortMap.newest;

    const [items, total] = await Promise.all([
      Item.find(filter).sort(sortOption).skip(skip).limit(limit),
      Item.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, {
      items: items.map(toPublicItem),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getItemById(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return sendError(res, 404, 'Item report not found');
    }

    return sendSuccess(res, 200, toPublicItem(item));
  } catch (err) {
    return next(err);
  }
}

export async function createItem(req, res, next) {
  try {
    const {
      type,
      title,
      category,
      description,
      location,
      dateOccurred,
      imageUrl,
      reporterName,
      reporterEmail,
    } = req.body ?? {};

    const parsedDate = parseDateInput(dateOccurred);
    if (dateOccurred !== undefined && dateOccurred !== '' && !parsedDate) {
      return sendError(res, 400, 'Validation failed', [
        { field: 'dateOccurred', message: 'Please provide a valid date' },
      ]);
    }

    const item = await Item.create({
      type,
      title,
      category,
      description,
      location,
      dateOccurred: parsedDate,
      imageUrl,
      reporterName,
      reporterEmail,
    });

    return sendSuccess(
      res,
      201,
      toPublicItem(item),
      'Item report submitted successfully'
    );
  } catch (err) {
    return next(err);
  }
}

export async function updateItemStatus(req, res, next) {
  try {
    const rawStatus = req.body?.status;
    const nextStatus =
      typeof rawStatus === 'string' ? rawStatus.trim().toLowerCase() : '';

    if (!ITEM_STATUSES.includes(nextStatus)) {
      return sendError(res, 400, 'Invalid status value', [
        {
          field: 'status',
          message: `Status must be one of: ${ITEM_STATUSES.join(', ')}`,
        },
      ]);
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return sendError(res, 404, 'Item report not found');
    }

    if (item.status === nextStatus) {
      return sendError(
        res,
        409,
        `Item is already marked as ${nextStatus}`
      );
    }

    item.status = nextStatus;
    await item.save();

    return sendSuccess(
      res,
      200,
      toPublicItem(item),
      `Item status updated to ${nextStatus}`
    );
  } catch (err) {
    return next(err);
  }
}
